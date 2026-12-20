import { both } from "../i18n/strings";
import type { BillAnalysis, Flag, Severity } from "../types";
import { formatMoney, formatNumber, monthKey } from "./format";

const UNUSUAL = 0.4;
const ALERT = 0.8;

export interface UsageMonth {
  month: string;
  units: number | null;
  isCurrent: boolean;
  isUnusual: boolean;
}
export interface Usage {
  months: UsageMonth[];
  /** Average of the previous months; null with fewer than 3 readable months */
  average: number | null;
  current: number | null;
  /** 0.89 means 89% above average */
  change: number | null;
}

/** Trend data for the chart. The billing month never counts towards its own average. */
export function analyseUsage(bill: BillAnalysis): Usage {
  const last = bill.history.at(-1);
  const includesCurrent =
    last !== undefined &&
    bill.billingMonth !== null &&
    monthKey(last.month) === monthKey(bill.billingMonth);

  const previous = (includesCurrent ? bill.history.slice(0, -1) : bill.history).slice(-12);
  const current = bill.unitsConsumed ?? (includesCurrent ? last.units : null);
  const known = previous.flatMap((m) => (m.units === null ? [] : [m.units]));
  const mean = known.length >= 3 ? known.reduce((a, b) => a + b, 0) / known.length : 0;
  const average = mean > 0 ? mean : null;

  // Rounded, so exactly 40% over is not lost to floating-point error
  const over = (units: number | null) =>
    units !== null && average !== null ? Math.round((units / average - 1) * 1e6) / 1e6 : null;
  const unusual = (units: number | null) => (over(units) ?? 0) >= UNUSUAL;

  const months: UsageMonth[] = previous.map((m) => ({
    month: m.month,
    units: m.units,
    isCurrent: false,
    isUnusual: unusual(m.units),
  }));
  if (current !== null && bill.billingMonth !== null) {
    months.push({
      month: bill.billingMonth,
      units: current,
      isCurrent: true,
      isUnusual: unusual(current),
    });
  }
  return { months, average, current, change: over(current) };
}

type Topic = "usage" | "arrears" | "detection" | "sum";

/** AI flags carry no topic, so read it from the English title. */
function topicOf(flag: Flag): Topic | null {
  const title = flag.title.en.toLowerCase();
  if (/detection/.test(title)) return "detection";
  if (/arrear|unpaid|previous balance|outstanding/.test(title)) return "arrears";
  if (/add up|sum of|total mismatch/.test(title)) return "sum";
  if (/usage|units|consumption/.test(title) && /spike|jump|high|above|more|doubl|unusual/.test(title))
    return "usage";
  return null;
}

/** Deterministic flags (PRD §9.5) */
export function runChecks(bill: BillAnalysis): { topic: Topic; flag: Flag }[] {
  const found: { topic: Topic; flag: Flag }[] = [];
  const money = (n: number) => formatMoney(n, bill.currency);
  const add = (topic: Topic, severity: Severity, vars: Record<string, string> = {}) =>
    found.push({
      topic,
      flag: {
        severity,
        title: both(`flag.${topic}.title`, vars),
        detail: both(`flag.${topic}.detail`, vars),
        action: both(`flag.${topic}.action`, vars),
      },
    });

  if (bill.charges.some((c) => /detection/i.test(c.label))) add("detection", "alert");

  const { change, average, current } = analyseUsage(bill);
  if (change !== null && average !== null && current !== null && change >= UNUSUAL) {
    add("usage", change >= ALERT ? "alert" : "warning", {
      percent: formatNumber(change * 100),
      units: formatNumber(current),
      average: formatNumber(average),
    });
  }

  const arrears = bill.charges.reduce((s, c) => (c.category === "arrears" ? s + c.amount : s), 0);
  if (arrears > 0) add("arrears", "warning", { amount: money(arrears) });

  const sum = bill.charges.reduce((s, c) => s + c.amount, 0);
  const total = bill.totalPayable;
  if (bill.charges.length > 0 && total !== null && Math.abs(sum - total) > Math.abs(total) * 0.05)
    add("sum", "info", { sum: money(sum), total: money(total) });

  return found;
}

const RANK: Record<Severity, number> = { alert: 0, warning: 1, info: 2 };

/** Checks first, then AI flags on topics the checks did not cover, most serious first. */
export function mergeFlags(bill: BillAnalysis): Flag[] {
  const checks = runChecks(bill);
  const covered = new Set<Topic | null>(checks.map((c) => c.topic));
  return [
    ...checks.map((c) => c.flag),
    ...bill.flags.filter((f) => {
      const topic = topicOf(f);
      return topic === null || !covered.has(topic);
    }),
  ].sort((a, b) => RANK[a.severity] - RANK[b.severity]);
}
