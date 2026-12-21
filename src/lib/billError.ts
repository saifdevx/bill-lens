export type BillErrorCode =
  | "BAD_FILE"
  | "TOO_LARGE"
  | "NOT_BILL"
  | "NOT_ELECTRICITY"
  | "UNREADABLE"
  | "RATE_LIMIT"
  | "QUOTA"
  /** This device has no internet connection */
  | "OFFLINE"
  /** Nothing answered, or something other than our server did */
  | "UNREACHABLE"
  | "TIMEOUT"
  /** The answer started and then stopped */
  | "INTERRUPTED"
  | "SERVER";

export class BillError extends Error {
  readonly code: BillErrorCode;
  constructor(code: BillErrorCode) {
    super(code);
    this.name = "BillError";
    this.code = code;
  }
}

const FILE_PROBLEMS: BillErrorCode[] = ["BAD_FILE", "TOO_LARGE", "NOT_BILL", "NOT_ELECTRICITY", "UNREADABLE"];

/** Trying the same file again can help, unless the file itself is the problem. */
export const canRetrySameFile = (code: BillErrorCode): boolean => !FILE_PROBLEMS.includes(code);

const NO_SECOND_TRY: BillErrorCode[] = ["RATE_LIMIT", "QUOTA", "TOO_LARGE", "OFFLINE", "TIMEOUT"];

/** A second try straight away would make these worse, or only make people wait twice. */
export const canAutoRetry = (error: unknown): boolean =>
  !(error instanceof BillError && NO_SECOND_TRY.includes(error.code));
