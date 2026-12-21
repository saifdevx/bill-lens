import assert from "node:assert/strict";
import { after, afterEach, before, describe, it } from "node:test";
import { byteStream, geminiEvents, loadModules, sample } from "./helpers.mjs";

const KEY = "test-key-not-real";
const realFetch = globalThis.fetch;
const realError = console.error;
let modules, edge, gemini, client, trust, schemas;
let logs = [];

before(async () => {
  modules = await loadModules();
  edge = (await modules.load("/netlify/edge-functions/analyze.ts")).default;
  gemini = await modules.load("/server/gemini.ts");
  client = await modules.load("/src/lib/analyzeBill.ts");
  trust = await modules.load("/src/lib/trust.ts");
  schemas = {
    gemini: (await modules.load("/server/schema.ts")).RESPONSE_SCHEMA,
    zod: (await modules.load("/src/lib/billSchema.ts")).billSchema,
  };
  console.error = (...args) => logs.push(args.join(" "));
});
after(() => {
  console.error = realError;
  return modules.close();
});
afterEach(() => {
  globalThis.fetch = realFetch;
  logs = [];
});

const setEnv = (env = { GEMINI_API_KEY: KEY, GEMINI_MODEL: "some-model" }) => {
  // Many calls from one address: the limit has its own tests
  globalThis.Netlify = { env: { get: (name) => ({ RATE_LIMIT_PER_MINUTE: "0", ...env })[name] } };
};
const post = ({ mimeType, data }, headers = {}) =>
  new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: { "x-bill-type": mimeType, ...headers },
    body: data,
  });
const photo = { mimeType: "image/jpeg", data: "AAAA" };

describe("edge function", () => {
  it("streams only the answer text, whatever size the network chunks are", async () => {
    setEnv();
    const answer = JSON.stringify(sample());
    for (const newline of ["\n", "\r\n"])
      for (const chunk of [1, 2, 3, 7, 64, 100_000]) {
        globalThis.fetch = async () => new Response(byteStream(geminiEvents(answer, { newline }), chunk));
        const res = await edge(post(photo));
        assert.equal(res.status, 200);
        assert.equal(res.headers.get("cache-control"), "no-store");
        assert.equal(await res.text(), answer, `chunk ${chunk}`);
      }
  });

  it("sends Gemini the documented request, with the key only in the header", async () => {
    setEnv({ GEMINI_API_KEY: KEY, GEMINI_MODEL: "models/some-model" });
    let call;
    globalThis.fetch = async (url, init) => {
      call = { url, init, text: new TextDecoder().decode(init.body) };
      call.body = JSON.parse(call.text);
      return new Response(byteStream(geminiEvents("{}"), 50));
    };
    await (await edge(post(photo))).text();
    assert.match(call.url, /\/v1beta\/models\/some-model:streamGenerateContent\?alt=sse$/);
    assert.equal(call.init.headers["x-goog-api-key"], KEY);
    assert.ok(!call.url.includes(KEY) && !call.text.includes(KEY));
    const config = call.body.generationConfig;
    assert.equal(config.responseFormat.text.mimeType, "APPLICATION_JSON");
    assert.equal(config.thinkingConfig.thinkingLevel, "low");
    assert.ok(!("temperature" in config));
    assert.deepEqual(call.body.contents[0].parts[0].inlineData, photo);
  });

  it("never passes off a cut-off answer as complete", async () => {
    setEnv();
    for (const finishReason of [null, "MAX_TOKENS", "SPII"]) {
      globalThis.fetch = async () => new Response(byteStream(geminiEvents("{}", { finishReason }), 20));
      const res = await edge(post(photo));
      await assert.rejects(res.text());
    }
  });

  it("maps Gemini errors to codes and never logs the key", async () => {
    setEnv();
    const cases = [
      [429, "RESOURCE_EXHAUSTED", 429, "RATE_LIMIT"],
      [400, "API key not valid", 500, "CONFIG"],
      [404, "model not found", 500, "CONFIG"],
      [400, "The document has no pages", 400, "BAD_INPUT"],
      [503, "overloaded", 502, "UPSTREAM"],
    ];
    for (const [status, message, expected, code] of cases) {
      globalThis.fetch = async () => new Response(`${message} ${KEY}`, { status });
      const res = await edge(post(photo));
      assert.equal(res.status, expected);
      assert.deepEqual(await res.json(), { code });
    }
    globalThis.fetch = async () => Promise.reject(new TypeError("offline"));
    assert.deepEqual(await (await edge(post(photo))).json(), { code: "UPSTREAM" });
    assert.ok(logs.length >= 5 && !logs.join().includes(KEY));
  });

  it("rejects wrong methods, other sites, bad types, oversized and malformed bodies", async () => {
    setEnv();
    globalThis.fetch = async () => assert.fail("must not call Gemini");
    assert.equal((await edge(new Request("http://localhost/api/analyze"))).status, 405);
    assert.equal((await edge(post(photo, { "sec-fetch-site": "cross-site" }))).status, 403);
    assert.equal((await edge(post({ mimeType: "text/html", data: "AAAA" }))).status, 400);
    assert.equal((await edge(post({ mimeType: "image/png", data: "" }))).status, 400);
    const breakout = 'AAAA"}}],"tools":[{"';
    assert.equal((await edge(post({ ...photo, data: breakout }))).status, 400);
    assert.equal((await edge(post({ ...photo, data: "AAAA\\" }))).status, 400);
    assert.equal((await edge(post({ ...photo, data: "A".repeat(5_700_000) }))).status, 413);
  });

  it("accepts a 4 MB file", async () => {
    setEnv();
    globalThis.fetch = async () => new Response(byteStream(geminiEvents("{}"), 50));
    const data = Buffer.alloc(4 * 1024 * 1024).toString("base64");
    assert.equal((await edge(post({ mimeType: "application/pdf", data }))).status, 200);
  });

  it("reports a missing key or model as CONFIG", async () => {
    for (const env of [{}, { GEMINI_API_KEY: KEY }, { GEMINI_MODEL: "m" }]) {
      setEnv(env);
      assert.deepEqual(await (await edge(post(photo))).json(), { code: "CONFIG" });
    }
  });
});

describe("schemas", () => {
  it("ask Gemini for exactly the fields zod expects", () => {
    const keys = (o) => Object.keys(o).sort();
    assert.deepEqual(keys(schemas.gemini.properties), keys(schemas.zod.shape));
    const filled = schemas.zod.parse(sample());
    for (const name of ["charges", "history", "flags", "tips"])
      assert.deepEqual(keys(schemas.gemini.properties[name].items.properties), keys(filled[name][0]), name);
  });
});

describe("client", () => {
  const signal = () => new AbortController().signal;
  const reply = (text, init) => new Response(text, init);
  const code = (expected) => (e) => e.code === expected;
  const run = (responses, s = signal()) => {
    let calls = 0;
    globalThis.fetch = async () => {
      const next = responses[Math.min(calls++, responses.length - 1)];
      if (next instanceof Error) throw next;
      return next();
    };
    return client.requestAnalysis(photo, s, 1).then(
      (bill) => ({ bill, calls }),
      (error) => ({ error, calls }),
    );
  };
  const good = () => reply(byteStream(JSON.stringify(sample()), 3));

  it("assembles and validates a bill from tiny chunks, Urdu intact", async () => {
    const { bill, calls } = await run([good]);
    assert.equal(calls, 1);
    assert.equal(bill.totalPayable, 18954);
    assert.equal(bill.charges[0].explanation.ur, sample().charges[0].explanation.ur);
  });

  it("retries once, then succeeds or fails gracefully", async () => {
    assert.equal((await run([() => reply("{ broken"), good])).bill.totalPayable, 18954);
    assert.equal((await run([() => Response.json({ code: "UPSTREAM" }, { status: 502 }), good])).calls, 2);
    for (const [response, expected] of [
      [() => reply("{ broken"), "UNREADABLE"],
      [() => reply('{"isBill":true}'), "UNREADABLE"],
      [() => Response.json({ code: "UPSTREAM" }, { status: 502 }), "SERVER"],
      [() => reply("<html>", { status: 404 }), "UNREACHABLE"],
      [new TypeError("refused"), "UNREACHABLE"],
    ]) {
      const { error, calls } = await run([response]);
      assert.equal(error.code, expected);
      assert.equal(calls, 2, expected);
    }
  });

  it("names every failure, and retries only where that helps", async () => {
    const json = (code, status) => () => Response.json({ code }, { status });
    const cutOff = () =>
      reply(new ReadableStream({ start: (c) => (c.enqueue(new Uint8Array([123])), c.error(new Error("cut"))) }));
    for (const [response, expected, tries] of [
      [json("QUOTA", 429), "QUOTA", 1],
      [json("TIMEOUT", 504), "TIMEOUT", 1],
      [json("TOO_LARGE", 413), "TOO_LARGE", 1],
      [json("BAD_INPUT", 400), "UNREADABLE", 2],
      [json("CONFIG", 500), "SERVER", 2],
      [json("FORBIDDEN", 403), "SERVER", 2],
      // No code of ours: the host answered, not our server
      [() => reply("", { status: 413 }), "TOO_LARGE", 1],
      [() => reply("", { status: 429 }), "RATE_LIMIT", 1],
      [() => reply("", { status: 502 }), "UNREACHABLE", 2],
      [() => reply("<!doctype html>", { headers: { "content-type": "text/html" } }), "UNREACHABLE", 2],
      [cutOff, "INTERRUPTED", 2],
    ]) {
      const { error, calls } = await run([response]);
      assert.deepEqual([error.code, calls], [expected, tries]);
    }
  });

  it("uses the same website, or the address in VITE_API_BASE_URL", () => {
    assert.equal(client.apiUrl(""), "/api/analyze");
    assert.equal(client.apiUrl(" https://api.example/ "), "https://api.example/api/analyze");
  });

  it("does not retry a rate limit", async () => {
    const { error, calls } = await run([() => Response.json({ code: "RATE_LIMIT" }, { status: 429 })]);
    assert.ok(code("RATE_LIMIT")(error) && calls === 1);
  });

  it("stops without retrying when cancelled", async () => {
    const controller = new AbortController();
    let calls = 0;
    globalThis.fetch = (_, init) => {
      calls++;
      return new Promise((_, reject) =>
        init.signal.addEventListener("abort", () => reject(new DOMException("x", "AbortError"))),
      );
    };
    const pending = client.requestAnalysis(photo, controller.signal, 1);
    controller.abort();
    await assert.rejects(pending, { name: "AbortError" });
    assert.equal(calls, 1);
  });

  it("tells apart non-bills, other bills and unreadable ones", async () => {
    const as = (change) => () => reply(JSON.stringify({ ...sample(), ...change }));
    assert.equal((await run([as({ isBill: false })])).error.code, "NOT_BILL");
    assert.equal((await run([as({ billType: "gas" })])).error.code, "NOT_ELECTRICITY");
    assert.equal((await run([as({ totalPayable: null, charges: [] })])).error.code, "UNREADABLE");
  });
});

describe("trust", () => {
  const both = (en, ur = en) => ({ en, ur });

  it("leaves a truthful result alone", () => {
    const bill = schemas.zod.parse(sample());
    const result = trust.makeTrustworthy(bill);
    assert.deepEqual(result.summary, bill.summary);
    assert.deepEqual(result.tips, bill.tips);
    assert.deepEqual(result.flags, bill.flags);
  });

  it("hides personal numbers but keeps amounts and dates", () => {
    const hide = trust.cleanText;
    for (const text of [
      "CNIC 35202-1234567-1",
      "Call 0300-1234567",
      "Ref 04 14121 0123456 U",
      "Meter No. 482913",
      "میٹر نمبر 482913",
      "someone@example.com",
    ])
      assert.ok(/•••/.test(hide(text)) && !/\d{5,}/.test(hide(text)), `${text} -> ${hide(text)}`);
    for (const text of ["Rs 1,234,567 due 12-08-2026", "Cost of electricity 12,915", "GST 18%", "Meter rent 25"])
      assert.equal(hide(text), text);
    assert.equal(hide("۴۱۰ یونٹ"), "410 یونٹ");
  });

  it("drops or replaces text with invented numbers", () => {
    const bill = schemas.zod.parse(sample());
    bill.summary = both("Your bill is Rs 99,999.");
    bill.tips = [both("Save 30% with LED bulbs."), both("This saves Rs 50 a day."), both("Set the AC to 26°C.")];
    bill.charges[0].explanation = both("The official rate is Rs 47.69 per unit.");
    bill.flags = [both("Rs 5,000 extra")].map((title) => ({ severity: "info", title, detail: title, action: title }));
    const result = trust.makeTrustworthy(bill);
    assert.match(result.summary.en, /Rs\s18,954/);
    assert.ok(!result.summary.en.includes("99,999"));
    assert.deepEqual(result.tips.map((tip) => tip.en), ["Set the AC to 26°C."]);
    assert.ok(!result.charges[0].explanation.en.includes("47.69"));
    assert.equal(result.flags.length, 0);
  });

  it("allows rounding and simple differences", () => {
    const bill = schemas.zod.parse(sample());
    bill.summary = both("About Rs 19,000. That is 126 units more than June, or 44% more.");
    assert.equal(trust.makeTrustworthy(bill).summary.en, bill.summary.en);
  });
});
