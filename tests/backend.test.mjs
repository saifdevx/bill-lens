// The shared backend and its three adapters. No network: Gemini is always a stand-in.
import assert from "node:assert/strict";
import { once } from "node:events";
import { afterEach, beforeEach, describe, it } from "node:test";
import vercel from "../api/analyze.ts";
import netlify, { config } from "../netlify/edge-functions/analyze.ts";
import { handleAnalyze } from "../server/analyze.ts";
import { createLimiter } from "../server/guard.ts";
import { createBackend } from "../server/node.mjs";
import { readSettings } from "../server/settings.ts";
import { byteStream, geminiEvents, sample } from "./helpers.mjs";

const KEY = "test-key-not-real";
const APP = "https://localhost";
const ENV = { GEMINI_API_KEY: KEY, GEMINI_MODEL: "some-model" };
const settings = (env = {}) => readSettings((name) => ({ ...ENV, ...env })[name]);

const realFetch = globalThis.fetch;
const realError = console.error;
let logs;
beforeEach(() => {
  logs = [];
  console.error = (...args) => logs.push(args.join(" "));
});
afterEach(() => {
  console.error = realError;
  globalThis.fetch = realFetch;
});

const answer = JSON.stringify(sample());
const good = async () => new Response(byteStream(geminiEvents(answer), 64));
const post = (headers = {}, body = "AAAA") =>
  new Request("https://bill-lens.example/api/analyze", {
    method: "POST",
    headers: { "x-bill-type": "image/jpeg", ...headers },
    body,
  });
const run = (req, { env, ...context } = {}) =>
  handleAnalyze(req, { settings: settings(env), limiter: createLimiter(), fetch: good, ...context });
const codeOf = async (res) => [res.status, (await res.json()).code];

describe("shared core", () => {
  it("streams a valid answer unchanged", async () => {
    const res = await run(post());
    assert.equal(res.status, 200);
    assert.equal(await res.text(), answer);
  });

  it("breaks the stream on malformed or cut-off Gemini output", async () => {
    for (const body of ["data: {not json}\n\n", 'data: {"error":{"status":"UNAVAILABLE"}}\n\n', geminiEvents("{}", { finishReason: null }), ""]) {
      const res = await run(post(), { fetch: async () => new Response(byteStream(body, 9)) });
      await assert.rejects(res.text(), undefined, JSON.stringify(body.slice(0, 30)));
    }
  });

  it("tells the daily quota from a short rate limit", async () => {
    const reply = (body) => ({ fetch: async () => new Response(body, { status: 429 }) });
    assert.deepEqual(await codeOf(await run(post(), reply('{"error":{"code":"quota_exceeded"}}'))), [429, "QUOTA"]);
    assert.deepEqual(await codeOf(await run(post(), reply('{"quotaId":"GenerateRequestsPerDayPerProject"}'))), [429, "QUOTA"]);
    assert.deepEqual(await codeOf(await run(post(), reply('{"error":{"code":"rate_limit_exceeded"}}'))), [429, "RATE_LIMIT"]);
  });

  it("gives up when Gemini is silent, and says so", async () => {
    const silent = (_, { signal }) =>
      new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
    assert.deepEqual(await codeOf(await run(post(), { fetch: silent, headerTimeoutMs: 20 })), [504, "TIMEOUT"]);
    assert.deepEqual(await codeOf(await run(post(), { fetch: async () => new Response("", { status: 504 }) })), [504, "TIMEOUT"]);
  });

  it("stops Gemini when the visitor leaves", async () => {
    const visitor = new AbortController();
    let gemini;
    const pending = run(new Request(post(), { signal: visitor.signal }), {
      fetch: (_, { signal }) => {
        gemini = signal;
        return new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
      },
    });
    while (!gemini) await new Promise((resolve) => setTimeout(resolve, 1));
    visitor.abort();
    await pending;
    assert.ok(gemini.aborted);
  });

  it("never puts the key in a log or an answer", async () => {
    const res = await run(post(), { fetch: async () => new Response(`bad ${KEY}`, { status: 400 }) });
    assert.ok(!(await res.text()).includes(KEY) && logs.length > 0 && !logs.join().includes(KEY));
  });

  it("cleans up the settings", () => {
    const s = settings({ GEMINI_MODEL: " models/m ", ALLOWED_ORIGINS: " https://A.example/ , ,capacitor://localhost" });
    assert.equal(s.model, "m");
    assert.deepEqual(s.allowedOrigins, ["https://a.example", "capacitor://localhost"]);
    assert.equal(s.requestsPerMinute, 10);
    assert.equal(settings({ RATE_LIMIT_PER_MINUTE: "3" }).requestsPerMinute, 3);
    assert.equal(settings({ RATE_LIMIT_PER_MINUTE: "lots" }).requestsPerMinute, 10);
  });
});

describe("CORS", () => {
  const env = { ALLOWED_ORIGINS: APP };
  const cross = (origin) => ({ origin, "sec-fetch-site": "cross-site" });
  const allowOrigin = (res) => res.headers.get("access-control-allow-origin");
  const ask = (origin) =>
    new Request("https://bill-lens.example/api/analyze", { method: "OPTIONS", headers: cross(origin) });

  it("answers the preflight of an allowed app only", async () => {
    const yes = await run(ask(APP), { env });
    assert.equal(yes.status, 204);
    assert.equal(allowOrigin(yes), APP);
    assert.match(yes.headers.get("access-control-allow-headers"), /x-bill-type/);
    const no = await run(ask("https://evil.example"), { env });
    assert.equal(no.status, 403);
    assert.equal(allowOrigin(no), null);
  });

  it("lets an allowed app read answers and errors", async () => {
    const ok = await run(post(cross(APP)), { env });
    assert.deepEqual([ok.status, allowOrigin(ok), ok.headers.get("vary")], [200, APP, "Origin"]);
    const error = await run(post({ ...cross(APP), "x-bill-type": "text/html" }), { env });
    assert.deepEqual([error.status, allowOrigin(error)], [400, APP]);
  });

  it("refuses other websites without calling Gemini", async () => {
    const context = { fetch: () => assert.fail("must not call Gemini") };
    for (const headers of [cross("https://evil.example"), { origin: "https://evil.example" }, { origin: "null" }])
      assert.deepEqual(await codeOf(await run(post(headers), context)), [403, "FORBIDDEN"]);
    // Same website by default, also in older browsers that send only Origin
    for (const headers of [{ "sec-fetch-site": "same-origin" }, { origin: "https://bill-lens.example" }, {}])
      assert.equal((await run(post(headers))).status, 200);
  });

  it("accepts only POST", async () => {
    const res = await run(new Request("https://bill-lens.example/api/analyze"));
    assert.equal(res.status, 405);
    assert.match(res.headers.get("allow"), /POST/);
  });
});

describe("rate limit", () => {
  it("counts each visitor separately and starts again after a minute", () => {
    const limiter = createLimiter();
    const tries = (visitor, now) => [1, 2, 3].map(() => limiter.allow(visitor, 2, now));
    assert.deepEqual(tries("a", 0), [true, true, false]);
    assert.deepEqual(tries("b", 0), [true, true, false]);
    assert.deepEqual(tries("a", 59_999), [false, false, false]);
    assert.deepEqual(tries("a", 60_000), [true, true, false]);
    assert.ok(limiter.allow("a", 0, 60_000));
  });

  it("forgets the oldest visitor instead of growing without end", () => {
    const limiter = createLimiter(2);
    for (const visitor of ["a", "b", "c"]) limiter.allow(visitor, 1, 0);
    assert.equal(limiter.allow("c", 1, 1), false);
    assert.equal(limiter.allow("a", 1, 1), true);
  });

  it("answers RATE_LIMIT before spending any quota", async () => {
    let calls = 0;
    const context = {
      env: { RATE_LIMIT_PER_MINUTE: "1" },
      limiter: createLimiter(),
      visitor: "1.2.3.4",
      fetch: () => (calls++, good()),
    };
    assert.equal((await run(post(), context)).status, 200);
    assert.deepEqual(await codeOf(await run(post(), context)), [429, "RATE_LIMIT"]);
    assert.equal((await run(post(), { ...context, visitor: "5.6.7.8" })).status, 200);
    assert.equal(calls, 2);
  });
});

describe("adapters", () => {
  const limited = { ...ENV, RATE_LIMIT_PER_MINUTE: "1" };

  it("Netlify: reads its own environment and the visitor's IP", async () => {
    globalThis.fetch = good;
    globalThis.Netlify = { env: { get: (name) => limited[name] } };
    assert.equal(config.path, "/api/analyze");
    assert.equal(await (await netlify(post(), { ip: "10.0.0.1" })).text(), answer);
    assert.equal((await netlify(post(), { ip: "10.0.0.1" })).status, 429);
    assert.equal((await netlify(post(), { ip: "10.0.0.2" })).status, 200);
  });

  it("Vercel: reads its own environment and the visitor's IP", async () => {
    globalThis.fetch = good;
    Object.assign(process.env, limited);
    try {
      assert.equal(await (await vercel.fetch(post({ "x-real-ip": "10.1.0.1" }))).text(), answer);
      assert.equal((await vercel.fetch(post({ "x-real-ip": "10.1.0.1" }))).status, 429);
      assert.equal((await vercel.fetch(post({ "x-real-ip": "10.1.0.2" }))).status, 200);
    } finally {
      for (const name of Object.keys(limited)) delete process.env[name];
    }
  });

  const withServer = async (env, extra, use) => {
    const server = createBackend({ ...ENV, ...env }, { fetch: good, limiter: createLimiter(), ...extra });
    await once(server.listen(0, "127.0.0.1"), "listening");
    const base = `http://127.0.0.1:${server.address().port}`;
    const send = (headers = {}, body = "AAAA") =>
      realFetch(`${base}/api/analyze`, { method: "POST", headers: { "x-bill-type": "image/png", ...headers }, body });
    try {
      await use(base, send);
    } finally {
      server.closeAllConnections();
      server.close();
    }
  };

  it("Node: serves the API and a health check, and nothing else", () =>
    withServer({}, {}, async (base, send) => {
      assert.equal(await (await send()).text(), answer);
      assert.equal((await realFetch(`${base}/healthz`)).status, 200);
      assert.equal((await realFetch(`${base}/.env`)).status, 404);
      assert.deepEqual(await codeOf(await send({ origin: "https://evil.example" })), [403, "FORBIDDEN"]);
    }));

  it("Node: a cut-off answer looks cut off", () =>
    withServer({}, { fetch: async () => new Response(byteStream(geminiEvents("{}", { finishReason: null }), 9)) }, async (_, send) => {
      await assert.rejects(send().then((res) => res.text()));
    }));

  it("Node: refuses an oversized file with a readable answer", () =>
    withServer({}, {}, async (_, send) => {
      assert.deepEqual(await codeOf(await send({}, "A".repeat(5_700_000))), [413, "TOO_LARGE"]);
    }));

  it("Node: believes x-forwarded-for only when told to, and only its last entry", async () => {
    const twice = async (_, send) => {
      await send({ "x-forwarded-for": "fake-1, 9.9.9.9" });
      return (await send({ "x-forwarded-for": "fake-2, 8.8.8.8" })).status;
    };
    let status;
    await withServer({ RATE_LIMIT_PER_MINUTE: "1" }, {}, async (...args) => (status = await twice(...args)));
    assert.equal(status, 429);
    await withServer({ RATE_LIMIT_PER_MINUTE: "1", TRUST_PROXY: "true" }, {}, async (base, send) => {
      assert.equal(await twice(base, send), 200);
      assert.equal((await send({ "x-forwarded-for": "fake-3, 8.8.8.8" })).status, 429);
    });
  });
});
