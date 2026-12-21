import type { BillAnalysis } from "../types";
import { BillError, canAutoRetry, type BillErrorCode } from "./billError";
import { billSchema } from "./billSchema";
import { prepareUpload, type Upload } from "./compressImage";
import { makeTrustworthy } from "./trust";

/** Time to send the photo on a slow connection and get the first words back */
const FIRST_WAIT_MS = 90_000;
/** Once the answer has started, give up if it goes silent for this long */
const STALL_MS = 45_000;
const RETRY_DELAY_MS = 1_200;

/** The app may be served from somewhere else than the backend, for example inside an Android app. */
export const apiUrl = (base = import.meta.env.VITE_API_BASE_URL ?? ""): string =>
  `${base.trim().replace(/\/+$/, "")}/api/analyze`;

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

const SERVER_CODES: Record<string, BillErrorCode> = {
  RATE_LIMIT: "RATE_LIMIT",
  QUOTA: "QUOTA",
  TOO_LARGE: "TOO_LARGE",
  TIMEOUT: "TIMEOUT",
  BAD_INPUT: "UNREADABLE",
};
/** Without one of our codes, the answer came from the host and not from our server */
const HOST_STATUS: Record<number, BillErrorCode> = {
  404: "UNREACHABLE",
  405: "UNREACHABLE",
  413: "TOO_LARGE",
  429: "RATE_LIMIT",
  502: "UNREACHABLE",
  503: "UNREACHABLE",
  504: "TIMEOUT",
};

async function errorFrom(res: Response): Promise<BillError> {
  const { code } = (await res.json().catch(() => ({}))) as { code?: unknown };
  if (typeof code !== "string") return new BillError(HOST_STATUS[res.status] ?? "SERVER");
  if (code === "CONFIG")
    console.error("Bill Lens: the server is not set up. Its log says which setting is wrong.");
  if (code === "FORBIDDEN")
    console.error("Bill Lens: add this app's address to ALLOWED_ORIGINS on the server.");
  return new BillError(SERVER_CODES[code] ?? "SERVER");
}

/** A website host can answer an unknown address with its home page and status 200 */
const isWebPage = (res: Response) => res.headers.get("content-type")?.includes("text/html") ?? false;

async function request(upload: Upload, signal: AbortSignal): Promise<BillAnalysis> {
  // One controller for both "cancelled" and "stalled" (AbortSignal.any is too new for older phones)
  const connection = new AbortController();
  let isLate = false;
  let hasStarted = false;
  const stop = () => connection.abort();
  const giveUp = () => {
    isLate = true;
    stop();
  };
  signal.addEventListener("abort", stop);
  let timer = setTimeout(giveUp, FIRST_WAIT_MS);
  const stillAlive = () => {
    clearTimeout(timer);
    timer = setTimeout(giveUp, STALL_MS);
  };
  try {
    const res = await fetch(apiUrl(), {
      method: "POST",
      headers: { "content-type": "text/plain", "x-bill-type": upload.mimeType },
      body: upload.data,
      signal: connection.signal,
    });
    if (!res.ok) throw await errorFrom(res);
    if (!res.body || isWebPage(res)) throw new BillError("UNREACHABLE");
    hasStarted = true;
    stillAlive();
    return parseAnalysis(await readStream(res.body, stillAlive));
  } catch (error) {
    signal.throwIfAborted();
    if (error instanceof BillError) throw error;
    if (isLate) throw new BillError("TIMEOUT");
    if (navigator.onLine === false) throw new BillError("OFFLINE");
    throw new BillError(hasStarted ? "INTERRUPTED" : "UNREACHABLE");
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Sends the upload, with one automatic second try where that can help */
export async function requestAnalysis(
  upload: Upload,
  signal: AbortSignal,
  retryDelay = RETRY_DELAY_MS,
): Promise<BillAnalysis> {
  const first = await request(upload, signal).catch((error: unknown) => {
    if (signal.aborted || !canAutoRetry(error)) throw error;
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
