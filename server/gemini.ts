import type { ErrorCode } from "./errors.ts";
import { SYSTEM_PROMPT, USER_PROMPT } from "./prompt.ts";
import { RESPONSE_SCHEMA } from "./schema.ts";

const API = "https://generativelanguage.googleapis.com/v1beta/models";

/** Request fields checked against the Gemini docs on 21 Dec 2026; see docs/decisions.md */
const geminiRequest = (mimeType: string, data: string) => ({
  systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
  contents: [
    { role: "user", parts: [{ inlineData: { mimeType, data } }, { text: USER_PROMPT }] },
  ],
  generationConfig: {
    responseFormat: { text: { mimeType: "APPLICATION_JSON", schema: RESPONSE_SCHEMA } },
    thinkingConfig: { thinkingLevel: "low" },
    mediaResolution: "MEDIA_RESOLUTION_HIGH",
  },
});

const PLACEHOLDER = "@@BILL@@";

/** Builds the request JSON around the base64 bytes, so they are copied and never parsed */
function requestBody(mimeType: string, data: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const [before = "", after = ""] = JSON.stringify(geminiRequest(mimeType, PLACEHOLDER)).split(PLACEHOLDER);
  const parts = [encoder.encode(before), ...data, encoder.encode(after)];
  const body = new Uint8Array(parts.reduce((size, part) => size + part.length, 0));
  let at = 0;
  for (const part of parts) {
    body.set(part, at);
    at += part.length;
  }
  return body;
}

interface Call {
  model: string;
  apiKey: string;
  mimeType: string;
  data: Uint8Array[];
  signal: AbortSignal;
  fetch?: typeof fetch | undefined;
}

export const callGemini = ({ model, apiKey, mimeType, data, signal, fetch: send = fetch }: Call): Promise<Response> =>
  send(`${API}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
    body: requestBody(mimeType, data),
    signal,
  });

/** Sorts a failed Gemini response into one of our codes. `body` is Gemini's error JSON. */
export function errorCodeFor(status: number, body: string): ErrorCode {
  // The docs name the daily case quota_exceeded; older answers carry a quotaId such as "...PerDay..."
  if (status === 429) return /quota_exceeded|PerDay/i.test(body) ? "QUOTA" : "RATE_LIMIT";
  if (status === 408 || status === 504) return "TIMEOUT";
  if (status === 401 || status === 403 || status === 404) return "CONFIG";
  if (status === 400) {
    // A bad key and a bad request format are our mistakes. Anything else is about the file.
    return /API_KEY|API key|Unknown name|Invalid JSON payload|schema|thinking/i.test(body)
      ? "CONFIG"
      : "BAD_INPUT";
  }
  return "UPSTREAM";
}

interface GeminiChunk {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
    finishReason?: string;
  }[];
  error?: { status?: string };
}

/**
 * Turns Gemini's event stream into plain answer text. Network chunks can end anywhere, even inside
 * a character, so bytes are decoded as a stream and only complete events are parsed.
 * The output fails unless Gemini finished normally, so a cut-off answer never looks complete.
 */
export function sseToText(): TransformStream<Uint8Array, Uint8Array> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  let data: string[] = [];
  let finished = false;

  const dispatch = (out: TransformStreamDefaultController<Uint8Array>) => {
    if (data.length === 0) return;
    const chunk = JSON.parse(data.join("\n")) as GeminiChunk;
    data = [];
    if (chunk.error) throw new Error(`Gemini stream error: ${chunk.error.status ?? "unknown"}`);
    const candidate = chunk.candidates?.[0];
    const text = (candidate?.content?.parts ?? [])
      .map((part) => (part.thought ? "" : (part.text ?? "")))
      .join("");
    if (text) out.enqueue(encoder.encode(text));
    if (candidate?.finishReason) {
      if (candidate.finishReason !== "STOP")
        throw new Error(`Gemini stopped early: ${candidate.finishReason}`);
      finished = true;
    }
  };

  const readLines = (out: TransformStreamDefaultController<Uint8Array>) => {
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const raw of lines) {
      const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
      if (line === "") dispatch(out);
      else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
    }
  };

  return new TransformStream({
    transform(bytes, out) {
      buffer += decoder.decode(bytes, { stream: true });
      readLines(out);
    },
    flush(out) {
      buffer += `${decoder.decode()}\n\n`;
      readLines(out);
      if (!finished) throw new Error("Gemini stream ended without finishing");
    },
  });
}
