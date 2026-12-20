export type Lang = "en" | "ur";
export type Lang2 = Record<Lang, string>;

export type Category = "energy" | "fixed" | "tax" | "adjustment" | "arrears" | "other";
export type Severity = "info" | "warning" | "alert";

export interface Charge {
  /** As printed on the bill */
  label: string;
  amount: number;
  category: Category;
  explanation: Lang2;
}

export interface HistoryMonth {
  month: string;
  units: number | null;
  amount: number | null;
}

export interface Flag {
  severity: Severity;
  title: Lang2;
  detail: Lang2;
  /** "What you can do" */
  action: Lang2;
}

export interface BillAnalysis {
  isBill: boolean;
  billType: "electricity" | "gas" | "water" | "other";
  provider: string | null;
  currency: string;
  billingMonth: string | null;
  dueDate: string | null;
  unitsConsumed: number | null;
  /** Payable within the due date */
  totalPayable: number | null;
  payableAfterDueDate: number | null;
  charges: Charge[];
  /** Oldest to newest; may or may not include the billing month */
  history: HistoryMonth[];
  flags: Flag[];
  summary: Lang2;
  tips: Lang2[];
  confidence: "high" | "medium" | "low";
  unreadableFields: string[];
}
