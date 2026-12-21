// Shows every error in the real app without using any Gemini quota:  npm run mock
// The real backend runs with a fake Gemini. Pick what "Gemini" does at http://localhost:8787/mock
// "Offline" is the one case to switch on in the browser (DevTools > Network > Offline).
import { createServer } from "node:http";
import { createServer as createVite } from "vite";
import { createBackend } from "../server/node.mjs";
import { byteStream, geminiEvents, sample } from "./helpers.mjs";

const API_PORT = 8787;
const APP_PORT = 5180;

const answer = (change = {}) => new Response(byteStream(geminiEvents(JSON.stringify({ ...sample(), ...change })), 400));
const never = (_, { signal }) =>
  new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
const later = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

/** Functions stand in for Gemini. "refuse" and "page" stand in for a backend that is not running. */
const SCENARIOS = {
  good: async () => answer(),
  "low-confidence": async () => answer({ confidence: "low" }),
  "not-a-bill": async () => answer({ isBill: false }),
  "gas-bill": async () => answer({ billType: "gas" }),
  unreadable: async () => new Response(byteStream(geminiEvents("{ broken"), 50)),
  "rate-limit": async () => new Response('{"error":{"code":"rate_limit_exceeded"}}', { status: 429 }),
  "daily-quota": async () => new Response('{"error":{"code":"quota_exceeded"}}', { status: 429 }),
  "server-error": async () => new Response("overloaded", { status: 503 }),
  "slow-then-good": () => later(32_000).then(() => answer()),
  timeout: never,
  "cut-off": async () => new Response(byteStream(geminiEvents('{"isBill":', { finishReason: null }), 50)),
  refuse: "refuse",
  page: "page",
};
let current = "good";

const menu = () =>
  `<!doctype html><title>Bill Lens mock</title><h1>Gemini will answer: ${current}</h1><ul>${Object.keys(SCENARIOS)
    .map((name) => `<li><a href="/mock/${name}">${name}</a>`)
    .join("")}</ul>`;

const env = {
  GEMINI_API_KEY: "mock",
  GEMINI_MODEL: "mock",
  ALLOWED_ORIGINS: `http://localhost:${APP_PORT}`,
  RATE_LIMIT_PER_MINUTE: "0",
};
const backend = createBackend(env, { fetch: (...args) => SCENARIOS[current](...args), headerTimeoutMs: 34_000 });

createServer((req, res) => {
  if (req.url.startsWith("/mock")) {
    const name = req.url.split("/")[2];
    if (name in SCENARIOS) current = name;
    return res.writeHead(200, { "content-type": "text/html" }).end(menu());
  }
  if (current === "refuse") return req.socket.destroy();
  if (current === "page")
    return res
      .writeHead(200, { "content-type": "text/html", "access-control-allow-origin": "*", "access-control-allow-headers": "*" })
      .end("<!doctype html>");
  backend.emit("request", req, res);
}).listen(API_PORT);

// The app talks to another address here, as it will inside an Android app, so CORS is tested too
process.env.VITE_API_BASE_URL = `http://localhost:${API_PORT}`;
const vite = await createVite({ server: { port: APP_PORT, strictPort: true } });
await vite.listen();
console.log(`App: http://localhost:${APP_PORT}   Choose an error: http://localhost:${API_PORT}/mock`);
