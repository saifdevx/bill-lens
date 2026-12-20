import { CalendarDays, ReceiptText, Zap } from "lucide-react";
import { useCallback, type ReactNode } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { formatMoney, formatNumber, localizeDate } from "../lib/format";
import type { BillAnalysis } from "../types";
import { CountUp } from "./CountUp";

/** A dark bill with a tear-off stub, like the bank slip at the bottom of a paper bill. */
export function TotalCard({ bill, isSample }: { bill: BillAnalysis; isSample: boolean }) {
  const { lang, t } = useLanguage();
  const money = useCallback((n: number) => formatMoney(n, bill.currency), [bill.currency]);
  const hasStub = bill.dueDate !== null || bill.payableAfterDueDate !== null;

  return (
    <div className="relative text-white">
      {/* A separate layer: a filter shadow would be redrawn on every step of the count-up */}
      <div aria-hidden className="absolute inset-0 rounded-card shadow-[0_18px_40px_-8px_rgba(1,65,28,0.38)]" />
      <div className={`relative bg-forest px-5 pt-5 pb-6 ${hasStub ? "ticket-top" : "rounded-card"}`}>
        <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
          {bill.provider !== null ? (
            <p className="font-semibold text-white/85" dir="auto">{bill.provider}</p>
          ) : null}
          {isSample ? (
            <p className="rounded-full bg-amber px-2.5 py-1 text-sm font-bold text-forest">
              {t("results.sample")}
            </p>
          ) : null}
        </div>
        {bill.totalPayable !== null ? (
          <div className="mt-5">
            <p className="text-white/85">{t("results.total")}</p>
            <p dir="ltr" className="rtl:text-right">
              <CountUp
                value={bill.totalPayable}
                format={money}
                className="num text-[clamp(2.5rem,13.5vw,4rem)] font-bold tracking-tight"
              />
            </p>
          </div>
        ) : null}
        <ul className="mt-4 flex flex-wrap gap-2">
          {bill.unitsConsumed !== null ? (
            <Chip icon={<Zap className="size-4.5 text-amber" aria-hidden />}>
              {t("results.units", { units: formatNumber(bill.unitsConsumed) })}
            </Chip>
          ) : null}
          {bill.billingMonth !== null ? (
            <Chip icon={<ReceiptText className="size-4.5 text-amber" aria-hidden />}>
              {localizeDate(bill.billingMonth, lang)}
            </Chip>
          ) : null}
        </ul>
      </div>
      {hasStub ? (
        <div className="ticket-stub relative flex flex-wrap justify-between gap-x-6 gap-y-3 bg-[#0a5228] px-5 py-5">
          <div className="absolute inset-x-5 top-0 border-t-2 border-dashed border-white/35" />
          {bill.dueDate !== null ? (
            <div>
              <p className="flex items-center gap-1.5 text-sm text-white/85">
                <CalendarDays className="size-4" aria-hidden />
                {t("results.dueDate")}
              </p>
              <p className="text-lg font-bold">{localizeDate(bill.dueDate, lang)}</p>
            </div>
          ) : null}
          {bill.payableAfterDueDate !== null ? (
            <div>
              <p className="text-sm text-white/85">{t("results.afterDue")}</p>
              <p className="num mt-1 text-lg font-bold"><bdi>{money(bill.payableAfterDueDate)}</bdi></p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function Chip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-sm font-semibold">
      {icon}
      {children}
    </li>
  );
}
