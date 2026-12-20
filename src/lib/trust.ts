import { both } from "../i18n/strings";
import type { BillAnalysis, Lang2 } from "../types";
import { analyseUsage } from "./checks";
import { categoryTotals } from "./categories";
import { formatMoney, formatNumber } from "./format";

/*
 * The last line of defence between the AI and the screen. The prompt asks for no personal data and
 * no invented numbers; this file enforces it, as far as code can, on every real result.
 */

const HIDDEN = "•••";
/** CNIC, phone, reference, consumer and account numbers all have 10 or more digits */
const LONG_ID = /\+?\d(?:[ -]?\d){9,}/g;
/** Shorter numbers count as IDs when the text says so, for example "Meter No. 482913" */
const NAMED_ID =
  /((?:meter|consumer|customer|reference|ref|account|a\/c|cnic|phone|mobile)\s*(?:no|number|id|#)\.?\s*[:#-]?\s*|(?:میٹر|ریفرنس|کنزیومر|اکاؤنٹ|شناختی کارڈ|فون)\s*نمبر\s*[:#-]?\s*)[A-Z]{0,3}\d[\d-]{3,}/gi;
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/g;

const westernDigits = (text: string): string =>
  text
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/(\d)٬(?=\d)/g, "$1,")
    .replace(/(\d)٫(?=\d)/g, "$1.")
    .replace(/٪/g, "%");

export const cleanText = (text: string): string =>
  westernDigits(text)
    .replace(EMAIL, HIDDEN)
    .replace(NAMED_ID, `$1${HIDDEN}`)
    .replace(LONG_ID, HIDDEN)
    .trim();

const cleanBoth = (text: Lang2): Lang2 => ({ en: cleanText(text.en), ur: cleanText(text.ur) });

const NUMBER = /\d[\d,]*(?:\.\d+)?/g;
const numbersIn = (text: string) =>
  [...text.matchAll(NUMBER)].map((m) => ({
    value: Number(m[0].replaceAll(",", "")),
    raw: m[0],
    before: text.slice(0, m.index),
    after: text.slice(m.index + m[0].length),
  }));

interface Facts {
  values: number[];
  percents: number[];
}

/** Every number the text may mention: what the bill shows, plus simple sums and differences of it */
function factsOf(bill: BillAnalysis): Facts {
  const { average, current, change } = analyseUsage(bill);
  const categories = categoryTotals(bill.charges);
  const total = bill.totalPayable;
  const units = bill.history.flatMap((m) => (m.units === null ? [] : [m.units]));
  const amounts = bill.history.flatMap((m) => (m.amount === null ? [] : [m.amount]));
  const printed = bill.charges.map((c) => c.amount);
  const labelNumbers = bill.charges.flatMap((c) => numbersIn(c.label).map((n) => n.value));

  const values = [...units, ...amounts, ...printed, ...labelNumbers, ...categories.map((c) => c.amount)];
  values.push(printed.reduce((a, b) => a + b, 0));
  if (average !== null) values.push(average);
  if (total !== null) {
    values.push(total, ...amounts.map((a) => total - a), ...categories.map((c) => total - c.amount));
    if (bill.payableAfterDueDate !== null)
      values.push(bill.payableAfterDueDate, bill.payableAfterDueDate - total);
  }
  const percents = [...labelNumbers, ...categories.flatMap((c) => c.percent ?? [])];
  if (current !== null) {
    values.push(current, ...units.map((u) => current - u));
    if (average !== null) values.push(current - average);
    if (current > 0) values.push(...printed.map((a) => a / current));
    percents.push(...units.filter((u) => u > 0).map((u) => (current / u - 1) * 100));
  }
  if (change !== null) percents.push(change * 100);
  return { values: values.map(Math.abs), percents: percents.map(Math.abs) };
}

/** True if `value` is a known number, or one rounded to the nearest 10, 100 or 1,000 (within 3%) */
const isKnown = (value: number, known: number[]): boolean =>
  known.some(
    (k) =>
      Math.abs(k - value) <= (value < 100 ? 0.05 : 1) ||
      (Math.abs(k - value) <= k * 0.03 &&
        [10, 100, 1000].some((r) => value % r === 0 && Math.round(k / r) * r === value)),
  );

function isGrounded(text: string, facts: Facts): boolean {
  return numbersIn(text).every(({ value, raw, before, after }) => {
    if (/^\s*(%|percent|فیصد)/i.test(after))
      return facts.percents.some((p) => Math.abs(p - value) <= 1);
    const isMoney = /(rs\.?|pkr|روپے)\s*$/i.test(before) || /^\s*(rupees|روپے)/i.test(after);
    if (isMoney) return isKnown(value, facts.values);
    const isYear = /^(19|20)\d\d$/.test(raw);
    // Small plain numbers are dates, temperatures, "3 months" and so on
    return isYear || value < 100 || isKnown(value, facts.values);
  });
}

/** Used when the AI's own summary cannot be trusted. Built only from fields read off the bill. */
function plainSummary(bill: BillAnalysis): Lang2 {
  const parts: Lang2[] = [];
  if (bill.totalPayable !== null)
    parts.push(both("plain.total", { total: formatMoney(bill.totalPayable, bill.currency) }));
  if (bill.dueDate !== null) parts.push(both("plain.due", { date: bill.dueDate }));
  if (bill.unitsConsumed !== null)
    parts.push(both("plain.units", { units: formatNumber(bill.unitsConsumed) }));
  return { en: parts.map((p) => p.en).join(" "), ur: parts.map((p) => p.ur).join(" ") };
}

/** Cleans an AI result. Not used for the sample, which is written by hand. */
export function makeTrustworthy(raw: BillAnalysis): BillAnalysis {
  const bill: BillAnalysis = {
    ...raw,
    provider: raw.provider && cleanText(raw.provider),
    billingMonth: raw.billingMonth && cleanText(raw.billingMonth),
    dueDate: raw.dueDate && cleanText(raw.dueDate),
    unreadableFields: raw.unreadableFields.map(cleanText),
    history: raw.history.map((m) => ({ ...m, month: cleanText(m.month) })),
    charges: raw.charges.map((c) => ({
      ...c,
      label: cleanText(c.label),
      explanation: cleanBoth(c.explanation),
    })),
    summary: cleanBoth(raw.summary),
    tips: raw.tips.map(cleanBoth),
    flags: raw.flags.map((f) => ({
      ...f,
      title: cleanBoth(f.title),
      detail: cleanBoth(f.detail),
      action: cleanBoth(f.action),
    })),
  };

  const facts = factsOf(bill);
  const ok = (text: Lang2) => isGrounded(text.en, facts) && isGrounded(text.ur, facts);
  const filled = (text: Lang2) => text.en !== "" && text.ur !== "";

  return {
    ...bill,
    summary: ok(bill.summary) && filled(bill.summary) ? bill.summary : plainSummary(bill),
    charges: bill.charges.map((c) =>
      ok(c.explanation) && filled(c.explanation)
        ? c
        : { ...c, explanation: both(`plain.${c.category}`) },
    ),
    flags: bill.flags.filter((f) => filled(f.title) && ok(f.title) && ok(f.detail) && ok(f.action)),
    tips: bill.tips.filter((tip) => filled(tip) && ok(tip)),
  };
}
