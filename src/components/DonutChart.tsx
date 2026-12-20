import { useMemo, useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { categoryTotals, type CategoryTotal } from "../lib/categories";
import { formatMoney } from "../lib/format";
import type { BillAnalysis, Category } from "../types";
import { DonutReveal } from "./DonutReveal";

const RADIUS = 40;
const LENGTH = 2 * Math.PI * RADIUS;
const GAP = 1.6;

export function DonutChart({ bill }: { bill: BillAnalysis }) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState<Category | null>(null);
  const totals = useMemo(() => categoryTotals(bill.charges), [bill.charges]);
  const active = totals.find((row) => row.id === selected);
  const sum = totals.reduce((s, row) => s + row.amount, 0);
  const money = (n: number) => formatMoney(n, bill.currency);

  return (
    <div className="glass p-5">
      <div className="relative mx-auto size-60" aria-hidden dir="ltr">
        <DonutReveal>
          <Slices totals={totals} selected={selected} />
        </DonutReveal>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="max-w-32 text-sm leading-snug text-muted" dir="auto">
            {active ? t(`category.${active.id}`) : t("donut.total")}
          </span>
          <span className="num text-xl font-bold text-forest">
            {money(active ? active.amount : (bill.totalPayable ?? sum))}
          </span>
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-muted">{t("donut.hint")}</p>
      <ul className="mt-1">
        {totals.map((row) => (
          <li key={row.id}>
            <button
              type="button"
              aria-pressed={selected === row.id}
              onClick={() => setSelected((now) => (now === row.id ? null : row.id))}
              className={`press-row flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-start ${
                selected === row.id ? "bg-forest/8" : "hover:bg-forest/4"
              }`}
            >
              <span className="size-3.5 shrink-0 rounded-full" style={{ background: row.color }} />
              <span className="flex-1 font-medium">{t(`category.${row.id}`)}</span>
              <span className="flex flex-col items-end py-1">
                <span className="num font-semibold"><bdi>{money(row.amount)}</bdi></span>
                {row.percent !== null ? (
                  <span className="num text-sm text-muted">
                    <bdi>{row.percent === 0 ? "<1%" : `${row.percent}%`}</bdi>
                  </span>
                ) : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Slices({ totals, selected }: { totals: CategoryTotal[]; selected: Category | null }) {
  const positive = totals.filter((row) => row.amount > 0);
  const total = positive.reduce((s, row) => s + row.amount, 0);
  const gap = positive.length > 1 ? GAP : 0;
  const slices = positive.map((row, i) => ({
    ...row,
    start: (positive.slice(0, i).reduce((s, r) => s + r.amount, 0) / total) * LENGTH,
    length: Math.max((row.amount / total) * LENGTH - gap, 0.8),
  }));

  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
      {slices.map((slice) => (
        <circle
          key={slice.id}
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          stroke={slice.color}
          strokeWidth="13"
          strokeDasharray={`${slice.length.toFixed(2)} ${LENGTH.toFixed(2)}`}
          transform={`rotate(${((slice.start / LENGTH) * 360 - 90).toFixed(2)} 50 50)`}
          className="transition-opacity duration-200"
          opacity={selected === null || selected === slice.id ? 1 : 0.18}
        />
      ))}
    </svg>
  );
}
