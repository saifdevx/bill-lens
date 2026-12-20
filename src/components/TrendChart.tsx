import { motion, useInView } from "motion/react";
import { useRef, useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { formatNumber, localizeDate, monthName } from "../lib/format";
import type { Usage, UsageMonth } from "../lib/checks";

const barColor = (m: UsageMonth) =>
  m.isUnusual ? "bg-coral" : m.isCurrent ? "bg-emerald" : "bg-sky";

export function TrendChart({ usage }: { usage: Usage }) {
  const { lang, t } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const { months, average, change } = usage;
  const [picked, setPicked] = useState(months.length - 1);

  const known = months.filter((m) => m.units !== null);
  if (known.length < 2) return <p className="px-1 text-muted">{t("trend.none")}</p>;

  const max = Math.max(...known.map((m) => m.units ?? 0), 1);
  const focus = months[picked] ?? months.at(-1)!;
  const hasUnusual = months.some((m) => m.isUnusual);
  const hasNormalCurrent = months.some((m) => m.isCurrent && !m.isUnusual);
  const percent = change === null ? 0 : Math.round(Math.abs(change) * 100);

  return (
    <div className="glass p-5">
      <p aria-hidden className="flex flex-wrap items-baseline gap-x-2">
        <span className="num text-3xl font-bold text-forest">
          {focus.units === null ? "–" : formatNumber(focus.units)}
        </span>
        <span className="text-muted">
          {t("trend.readout", { month: localizeDate(focus.month, lang) })}
        </span>
      </p>

      <div
        ref={ref}
        aria-hidden
        onPointerLeave={(e) => (e.pointerType === "mouse" ? setPicked(months.length - 1) : undefined)}
        className="relative mt-5 flex h-44"
      >
        {months.map((m, i) => (
          <div
            key={`${m.month}-${i}`}
            onClick={() => setPicked(i)}
            onPointerEnter={(e) => (e.pointerType === "mouse" ? setPicked(i) : undefined)}
            className="flex flex-1 cursor-pointer items-end px-[2px]"
          >
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: inView ? 1 : 0 }}
              transition={{ type: "spring", stiffness: 170, damping: 22, delay: i * 0.05 }}
              className={`w-full origin-bottom rounded-t-md transition-opacity ${barColor(m)} ${
                i === picked ? "" : "opacity-65"
              }`}
              style={{ height: `${((m.units ?? 0) / max) * 100}%` }}
            />
          </div>
        ))}
        {average !== null ? (
          <div
            className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-forest/55"
            style={{ bottom: `${(average / max) * 100}%` }}
          />
        ) : null}
      </div>
      {/* Every third month is named, counting back from this one, so labels never collide */}
      <div aria-hidden className="mt-1.5 flex h-8">
        {months.map((m, i) => (
          <div key={`${m.month}-${i}`} className="relative flex-1">
            {(months.length - 1 - i) % 3 === 0 ? (
              <span
                className={`absolute top-0 text-sm whitespace-nowrap ${
                  i === months.length - 1 ? "end-0 font-bold text-ink" : i === 0 ? "start-0 text-muted" : "left-1/2 -translate-x-1/2 text-muted"
                }`}
              >
                {monthName(m.month, lang)}
              </span>
            ) : null}
          </div>
        ))}
      </div>

      <ul aria-hidden className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <Key color="bg-sky" label={t("trend.past")} />
        {hasNormalCurrent ? <Key color="bg-emerald" label={t("trend.current")} /> : null}
        {hasUnusual ? <Key color="bg-coral" label={t("trend.unusual")} /> : null}
        {average !== null ? (
          <li className="flex items-center gap-2">
            <span className="w-4 border-t-2 border-dashed border-forest/55" />
            {t("trend.average", { units: formatNumber(average) })}
          </li>
        ) : null}
      </ul>

      {change !== null ? (
        <p className="mt-4 text-lg font-semibold text-forest">
          {percent < 5
            ? t("trend.same")
            : t(change > 0 ? "trend.higher" : "trend.lower", { percent: String(percent) })}
        </p>
      ) : null}
      <ul className="sr-only">
        {known.map((m) => (
          <li key={m.month}>
            {localizeDate(m.month, lang)}: {t("results.units", { units: formatNumber(m.units ?? 0) })}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Key({ color, label }: { color: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className={`size-3 rounded-sm ${color}`} />
      {label}
    </li>
  );
}
