import type { Category, Charge } from "../types";

/** Display order, and the donut colour of each category (PRD §8.1) */
export const CATEGORIES: { id: Category; color: string }[] = [
  { id: "energy", color: "var(--color-emerald)" },
  { id: "tax", color: "var(--color-violet)" },
  { id: "adjustment", color: "var(--color-amber)" },
  { id: "fixed", color: "var(--color-sky)" },
  { id: "arrears", color: "var(--color-coral)" },
  { id: "other", color: "var(--color-grey)" },
];

export const categoryColor = (id: Category): string =>
  CATEGORIES.find((c) => c.id === id)?.color ?? "var(--color-grey)";

export interface CategoryTotal {
  id: Category;
  color: string;
  amount: number;
  /** Whole-number share of the positive charges; null for credits */
  percent: number | null;
}

/** Totals per category. Percentages use largest-remainder rounding, so they always add to 100. */
export function categoryTotals(charges: Charge[]): CategoryTotal[] {
  const rows = CATEGORIES.map((c) => ({
    ...c,
    amount: charges.reduce((sum, ch) => (ch.category === c.id ? sum + ch.amount : sum), 0),
  })).filter((r) => r.amount !== 0);

  const positive = rows.filter((r) => r.amount > 0);
  const total = positive.reduce((sum, r) => sum + r.amount, 0);
  const shares = positive.map((r) => {
    const exact = (r.amount / total) * 100;
    return { id: r.id, floor: Math.floor(exact), rest: exact % 1 };
  });
  const missing = 100 - shares.reduce((sum, s) => sum + s.floor, 0);
  const roundedUp = new Set(
    shares.toSorted((a, b) => b.rest - a.rest).slice(0, missing).map((s) => s.id),
  );
  const percents = new Map(shares.map((s) => [s.id, s.floor + (roundedUp.has(s.id) ? 1 : 0)]));

  return rows.map((r) => ({ ...r, percent: percents.get(r.id) ?? null }));
}
