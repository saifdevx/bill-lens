/** What the app is told when something fails. Details go to the server log only. */
export type ErrorCode =
  /** Too many requests in a short time, from this visitor or in total */
  | "RATE_LIMIT"
  /** Gemini's daily allowance is used up */
  | "QUOTA"
  | "BAD_INPUT"
  | "TOO_LARGE"
  /** Gemini took too long to start answering */
  | "TIMEOUT"
  | "UPSTREAM"
  /** The key, model or request format is wrong: the owner has to fix it */
  | "CONFIG"
  /** The request came from a website that is not allowed to use this server */
  | "FORBIDDEN";

const STATUS: Record<ErrorCode, number> = {
  RATE_LIMIT: 429,
  QUOTA: 429,
  BAD_INPUT: 400,
  TOO_LARGE: 413,
  TIMEOUT: 504,
  UPSTREAM: 502,
  CONFIG: 500,
  FORBIDDEN: 403,
};

export const NO_STORE = { "cache-control": "no-store", "x-content-type-options": "nosniff" };

export const fail = (code: ErrorCode): Response =>
  Response.json({ code }, { status: STATUS[code], headers: NO_STORE });
