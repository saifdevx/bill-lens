import type { Lang } from "../types";

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** Western digits in both languages (PRD §8.2) */
export const formatNumber = (n: number): string => number.format(n);

/** The no-break space keeps "Rs" and its number on one line */
export const formatMoney = (n: number, currency: string): string =>
  `${n < 0 ? "-" : ""}${currency === "PKR" ? "Rs" : currency}\u00a0${number.format(Math.abs(n))}`;

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const URDU_MONTHS = [
  "جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون",
  "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر",
];
const MONTH_WORD =
  /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:uary|ruary|ch|il|e|y|ust|t|tember|ober|ember)?\b/i;

/** Swaps an English month name for its Urdu name; everything else stays as printed. */
export const localizeDate = (printed: string, lang: Lang): string =>
  lang === "en"
    ? printed
    : printed.replace(MONTH_WORD, (_, m: string) => URDU_MONTHS[MONTHS.indexOf(m.toLowerCase())] ?? m);

/** Only the month name, for chart labels */
export const monthName = (printed: string, lang: Lang): string => {
  const word = printed.match(MONTH_WORD)?.[1];
  return word ? localizeDate(word, lang) : printed;
};

/** "Jul 2026", "JUL-26" and "July 26" all become "jul26" */
export const monthKey = (printed: string): string => {
  const word = printed.match(/[a-z]{3}/i)?.[0].toLowerCase();
  const year = printed.match(/\d{2,4}(?!.*\d)/)?.[0].slice(-2);
  return word && year ? word + year : printed.trim().toLowerCase();
};
