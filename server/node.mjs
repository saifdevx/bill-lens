// Runs the backend on any machine with Node 22.18 or newer: a VPS, Docker, Cloud Run.
// Plain JavaScript, so it needs neither a build step nor Node's type package.
//   node --env-file=.env server/node.mjs
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { pathToFileURL } from "node:url";
import { handleAnalyze } from "./analyze.ts";
import { readSettings } from "./settings.ts";

/** Behind a proxy, every visitor seems to come from the proxy. It adds the real address last. */
const visitorOf = (req, trustProxy) =>
  (trustProxy && String(req.headers["x-forwarded-for"] ?? "").split(",").at(-1).trim()) ||
  req.socket.remoteAddress;

function toRequest(req, signal) {
  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  return new Request(new URL(req.url, `http://${req.headers.host ?? "localhost"}`), {
    method: req.method,
    headers: Object.entries(req.headers).flatMap(([name, value]) =>
      [value].flat().map((one) => [name, one]),
    ),
    body: hasBody ? Readable.toWeb(req) : null,
    duplex: "half",
    signal,
  });
}

async function send(response, res) {
  res.writeHead(response.status, Object.fromEntries(response.headers));
  if (response.body) await pipeline(Readable.fromWeb(response.body), res);
  else res.end();
}

/** `env` and `extra` (a fake Gemini, for example) are passed in by the tests */
export const createBackend = (env = process.env, extra = {}) =>
  createServer(async (req, res) => {
    const gone = new AbortController();
    res.on("close", () => gone.abort());
    try {
      const path = req.url.split("?", 1)[0];
      if (path === "/healthz") return void res.writeHead(200).end("ok");
      if (path !== "/api/analyze") return void res.writeHead(404).end();
      const response = await handleAnalyze(toRequest(req, gone.signal), {
        settings: readSettings((name) => env[name]),
        visitor: visitorOf(req, env.TRUST_PROXY === "true"),
        ...extra,
      });
      await send(response, res);
    } catch (error) {
      // A cut-off answer must look cut off: closing the connection does that
      if (!gone.signal.aborted) console.error(`Request failed: ${error.message}`);
      if (res.headersSent) res.destroy();
      else res.writeHead(400).end();
    }
  });

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 8787);
  // Only this machine by default. A container must listen on 0.0.0.0 (the Dockerfile sets it).
  const host = process.env.HOST ?? "127.0.0.1";
  const server = createBackend().listen(port, host, () =>
    console.log(`Bill Lens backend: http://${host}:${port}/api/analyze`),
  );
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.close(() => process.exit(0)));
}
