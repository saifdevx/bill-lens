import type { BillAnalysis } from "../types";
import { BillError } from "./billError";
import { billSchema } from "./billSchema";
import { prepareUpload, type Upload } from "./compressImage";
import { makeTrustworthy } from "./trust";

/** Give up if the server goes silent for this long */
const STALL_MS = 45_000;
const RETRY_DELAY_MS = 1_200;

/** Joins the streamed chunks. Urdu letters can be split across chunks, so decoding is streamed too. */
export async function readStream(body: ReadableStream<Uint8Array>, onChunk?: () => void): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    onChunk?.();
    text += decoder.decode(value, { stream: true });
  }
}

/** Throws UNREADABLE if the text is not a complete, valid analysis */
export function parseAnalysis(text: string): BillAnalysis {
  const json = text.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  try {
    return billSchema.parse(JSON.parse(json));
  } catch {
    throw new BillError("UNREADABLE");
  }
}

/** Turns an analysis that is valid but not usable into the right error */
export function assertUsable(bill: BillAnalysis): BillAnalysis {
  if (!bill.isBill) throw new BillError("NOT_BILL");
  if (bill.billType !== "electricity") throw new BillError("NOT_ELECTRICITY");
  if (bill.totalPayable === null && bill.charges.length === 0) throw new BillError("UNREADABLE");
  return bill;
}

async function errorFrom(res: Response): Promise<BillError> {
  const { code } = (await res.json().catch(() => ({}))) as { code?: unknown };
  if (code === "RATE_LIMIT") return new BillError("RATE_LIMIT");
  if (code === "BAD_INPUT") return new BillError("UNREADABLE");
  if (code === "CONFIG")
    console.error("Bill Lens: the server is not set up. Its log says which setting is wrong.");
  return new BillError("SERVER");
}

async function request(upload: Upload, signal: AbortSignal): Promise<BillAnalysis> {
  // One controller for both "cancelled" and "stalled" (AbortSignal.any is too new for older phones)
  const connection = new AbortController();
  const stop = () => connection.abort();
  signal.addEventListener("abort", stop);
  let timer = setTimeout(stop, STALL_MS);
  const stillAlive = () => {
    clearTimeout(timer);
    timer = setTimeout(stop, STALL_MS);
  };
  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "content-type": "text/plain", "x-bill-type": upload.mimeType },
      body: upload.data,
      signal: connection.signal,
    });
    if (!res.ok || !res.body) throw await errorFrom(res);
    return parseAnalysis(await readStream(res.body, stillAlive));
  } catch (error) {
    signal.throwIfAborted();
    throw error instanceof BillError ? error : new BillError("NETWORK");
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }
}

const isFinal = (error: unknown) => error instanceof BillError && error.code === "RATE_LIMIT";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Sends the upload, with one automatic second try. Retrying a rate limit would only make it worse. */
export async function requestAnalysis(
  upload: Upload,
  signal: AbortSignal,
  retryDelay = RETRY_DELAY_MS,
): Promise<BillAnalysis> {
  const first = await request(upload, signal).catch((error: unknown) => {
    if (signal.aborted || isFinal(error)) throw error;
    return null;
  });
  if (first) return makeTrustworthy(assertUsable(first));
  await wait(retryDelay);
  signal.throwIfAborted();
  return makeTrustworthy(assertUsable(await request(upload, signal)));
}

/** Photo or PDF in, trustworthy analysis out. Rejects with a BillError, or an AbortError if cancelled. */
export async function analyzeBill(file: File, signal: AbortSignal): Promise<BillAnalysis> {
  const upload = await prepareUpload(file);
  signal.throwIfAborted();
  return requestAnalysis(upload, signal);
}
