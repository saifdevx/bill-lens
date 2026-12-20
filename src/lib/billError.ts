export type BillErrorCode =
  | "BAD_FILE"
  | "NOT_BILL"
  | "NOT_ELECTRICITY"
  | "UNREADABLE"
  | "RATE_LIMIT"
  | "NETWORK"
  | "SERVER";

export class BillError extends Error {
  readonly code: BillErrorCode;
  constructor(code: BillErrorCode) {
    super(code);
    this.name = "BillError";
    this.code = code;
  }
}

/** Trying the same file again can help with these; the rest need a different file. */
export const canRetrySameFile = (code: BillErrorCode): boolean =>
  code === "RATE_LIMIT" || code === "NETWORK" || code === "SERVER";
