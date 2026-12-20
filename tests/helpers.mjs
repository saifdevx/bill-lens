import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));

/** Loads the app's TypeScript through Vite, so tests need no build step or extra library */
export async function loadModules() {
  const server = await createServer({
    root,
    server: { middlewareMode: true, ws: false },
    appType: "custom",
    logLevel: "error",
  });
  const load = (path) => server.ssrLoadModule(path);
  return { load, close: () => server.close() };
}

export const sample = () =>
  JSON.parse(readFileSync(new URL("../src/sample/sample-analysis.json", import.meta.url), "utf8"));

/** Gemini's event stream for `text`, cut into small text pieces, with a thought part first */
export function geminiEvents(text, { finishReason = "STOP", newline = "\r\n", size = 37 } = {}) {
  const event = (value) => `data: ${JSON.stringify(value)}${newline}${newline}`;
  let out = event({
    candidates: [{ content: { parts: [{ text: "SECRET THOUGHT", thought: true }] }, index: 0 }],
  });
  for (let i = 0; i < text.length; i += size)
    out += event({ candidates: [{ content: { parts: [{ text: text.slice(i, i + size) }] }, index: 0 }] });
  if (finishReason)
    out += event({
      candidates: [{ content: { parts: [{ text: "" }] }, finishReason, index: 0 }],
      usageMetadata: { totalTokenCount: 1 },
    });
  return out;
}

/** A byte stream that ignores character and event boundaries */
export function byteStream(text, chunkSize) {
  const bytes = new TextEncoder().encode(text);
  let at = 0;
  return new ReadableStream({
    pull(controller) {
      if (at >= bytes.length) return controller.close();
      controller.enqueue(bytes.slice(at, at + chunkSize));
      at += chunkSize;
    },
  });
}
