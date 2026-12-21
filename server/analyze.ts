import { fail, NO_STORE } from "./errors.ts";
import { callGemini, errorCodeFor, sseToText } from "./gemini.ts";
import { checkOrigin, createLimiter, preflight, type Limiter } from "./guard.ts";
import type { Settings } from "./settings.ts";

/*
 * The whole backend. It uses only Request, Response and fetch and never reads environment
 * variables, so any host can run it behind a few lines of adapter.
 */

export interface Context {
  settings: Settings;
  /** The visitor's IP address, as reported by the host and not by the visitor */
  visitor?: string | undefined;
  /** Replaced in tests */
  limiter?: Limiter;
  fetch?: typeof fetch;
  headerTimeoutMs?: number;
}

const MIME_TYPES = ["image/jpeg", "image/png", "application/pdf"];
/** A 4 MB file is about 5.6 million base64 characters */
const MAX_BASE64 = 5_600_000;
/** Netlify ends the request if headers take 40 s. Stop sooner, so the app gets a proper error. */
const HEADER_TIMEOUT_MS = 35_000;

const sharedLimiter = createLimiter();

/**
 * Reads the base64 body as raw bytes, giving up as soon as it passes the limit.
 * Staying with bytes matters: parsing megabytes of text uses up Netlify's 50 ms of CPU time.
 */
async function readBody(req: Request): Promise<Uint8Array[] | "TOO_LARGE"> {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BASE64) return "TOO_LARGE";
  if (!req.body) return [];
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return chunks;
    size += value.byteLength;
    if (size > MAX_BASE64) {
      await reader.cancel();
      return "TOO_LARGE";
    }
    chunks.push(value);
  }
}

const QUOTE = 0x22;
const BACKSLASH = 0x5c;
/** Without these two characters, the data cannot break out of its string in Gemini's request */
const isSafe = (chunks: Uint8Array[]) =>
  chunks.length > 0 && chunks.every((c) => !c.includes(QUOTE) && !c.includes(BACKSLASH));

/**
 * POST /api/analyze, with the file as base64 text and its type in the x-bill-type header.
 * Sends the bill to Gemini and streams back its JSON as plain text. Stores nothing.
 */
export async function handleAnalyze(req: Request, context: Context): Promise<Response> {
  const origin = checkOrigin(req, context.settings.allowedOrigins);
  if (req.method === "OPTIONS") return preflight(origin);
  const res = origin.allowed ? await analyze(req, context) : fail("FORBIDDEN");
  for (const [name, value] of Object.entries(origin.headers)) res.headers.set(name, value);
  return res;
}

async function analyze(req: Request, context: Context): Promise<Response> {
  const { settings, visitor = "unknown", limiter = sharedLimiter } = context;
  const { apiKey, model } = settings;

  if (req.method !== "POST")
    return new Response(null, { status: 405, headers: { ...NO_STORE, allow: "POST, OPTIONS" } });
  if (!apiKey || !model) {
    console.error(`Bill Lens setup: ${apiKey ? "GEMINI_MODEL" : "GEMINI_API_KEY"} is not set.`);
    return fail("CONFIG");
  }
  if (!limiter.allow(visitor, settings.requestsPerMinute)) return fail("RATE_LIMIT");

  const mimeType = req.headers.get("x-bill-type") ?? "";
  if (!MIME_TYPES.includes(mimeType)) return fail("BAD_INPUT");
  const data = await readBody(req).catch(() => []);
  if (data === "TOO_LARGE") return fail("TOO_LARGE");
  if (!isSafe(data)) return fail("BAD_INPUT");

  const upstream = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    upstream.abort();
  }, context.headerTimeoutMs ?? HEADER_TIMEOUT_MS);
  // If the visitor cancels, stop Gemini too, so no quota is spent on an answer nobody reads
  req.signal.addEventListener("abort", () => upstream.abort());

  let res: Response;
  try {
    res = await callGemini({ model, apiKey, mimeType, data, signal: upstream.signal, fetch: context.fetch });
  } catch {
    console.error(timedOut ? "Gemini did not answer in time." : "Gemini could not be reached.");
    return fail(timedOut ? "TIMEOUT" : "UPSTREAM");
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok || !res.body) {
    const detail = await res.text().catch(() => "");
    const code = errorCodeFor(res.status, detail);
    // Gemini's error text describes the request format, never the bill. The key is never logged.
    console.error(`Gemini ${res.status} (${code}): ${detail.replaceAll(apiKey, "***").slice(0, 400)}`);
    return fail(code);
  }

  return new Response(res.body.pipeThrough(sseToText()), {
    headers: { ...NO_STORE, "content-type": "text/plain; charset=utf-8" },
  });
}
