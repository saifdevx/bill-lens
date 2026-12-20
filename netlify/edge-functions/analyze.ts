import { callGemini, errorCodeFor, sseToText, type ErrorCode } from "./lib/gemini.ts";

declare const Netlify: { env: { get(name: string): string | undefined } };

const MIME_TYPES = ["image/jpeg", "image/png", "application/pdf"];
/** A 4 MB file is about 5.6 million base64 characters */
const MAX_BASE64 = 5_600_000;
/** Netlify ends the request if headers take 40 s. Stop sooner, so the app gets a proper error. */
const HEADER_TIMEOUT_MS = 35_000;

const NO_STORE = { "cache-control": "no-store", "x-content-type-options": "nosniff" };

const fail = (status: number, code: ErrorCode) =>
  Response.json({ code }, { status, headers: NO_STORE });

const STATUS: Record<ErrorCode, number> = {
  RATE_LIMIT: 429,
  BAD_INPUT: 400,
  UPSTREAM: 502,
  CONFIG: 500,
};

/**
 * Reads the base64 body as raw bytes, giving up as soon as it passes the limit.
 * Staying with bytes matters: parsing megabytes of text uses up Netlify's 50 ms of CPU time.
 */
async function readBody(req: Request): Promise<Uint8Array[] | null> {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BASE64 || !req.body) return null;
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return chunks;
    size += value.byteLength;
    if (size > MAX_BASE64) {
      await reader.cancel();
      return null;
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
export default async function analyze(req: Request): Promise<Response> {
  if (req.method !== "POST")
    return new Response(null, { status: 405, headers: { ...NO_STORE, allow: "POST" } });

  // Browsers always send this header, so other websites cannot spend our quota
  const site = req.headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin") return fail(403, "BAD_INPUT");

  const key = Netlify.env.get("GEMINI_API_KEY")?.trim();
  const model = Netlify.env.get("GEMINI_MODEL")?.trim().replace(/^models\//, "");
  if (!key || !model) {
    console.error(`Bill Lens setup: ${key ? "GEMINI_MODEL" : "GEMINI_API_KEY"} is not set.`);
    return fail(500, "CONFIG");
  }

  const mimeType = req.headers.get("x-bill-type") ?? "";
  if (!MIME_TYPES.includes(mimeType)) return fail(400, "BAD_INPUT");
  const data = await readBody(req).catch(() => null);
  if (data === null) return fail(413, "BAD_INPUT");
  if (!isSafe(data)) return fail(400, "BAD_INPUT");

  const upstream = new AbortController();
  const timer = setTimeout(() => upstream.abort(), HEADER_TIMEOUT_MS);
  let res: Response;
  try {
    res = await callGemini(model, key, mimeType, data, upstream.signal);
  } catch {
    console.error("Gemini could not be reached in time.");
    return fail(502, "UPSTREAM");
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok || !res.body) {
    const detail = await res.text().catch(() => "");
    const code = errorCodeFor(res.status, detail);
    // Gemini's error text describes the request format, never the bill. The key is never logged.
    console.error(`Gemini ${res.status} (${code}): ${detail.slice(0, 400).replaceAll(key, "***")}`);
    return fail(STATUS[code], code);
  }

  // If the visitor cancels, the pipe cancels the Gemini request too
  return new Response(res.body.pipeThrough(sseToText()), {
    headers: { ...NO_STORE, "content-type": "text/plain; charset=utf-8" },
  });
}
