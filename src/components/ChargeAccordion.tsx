import { ChevronDown } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import { useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { categoryColor } from "../lib/categories";
import { formatMoney, formatNumber } from "../lib/format";
import type { BillAnalysis, Charge } from "../types";

const MOVE = { duration: 0.24, ease: "easeOut" as const };

/** Laid out like the itemised part of a paper bill: label, dotted leader, amount. */
export function ChargeAccordion({ bill }: { bill: BillAnalysis }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="rounded-md bg-surface px-5 py-2 [box-shadow:var(--shadow-card)]">
      <p className="pt-2 pb-1 text-sm text-muted">{t("charges.hint")}</p>
      <LayoutGroup>
        <ul>
          {bill.charges.map((charge, i) => (
            <Row
              key={`${charge.label}-${i}`}
              id={`charge-${i}`}
              charge={charge}
              isOpen={open === i}
              openRow={open}
              onToggle={() => setOpen((now) => (now === i ? null : i))}
            />
          ))}
        </ul>
        {bill.totalPayable !== null ? (
          <motion.p
            layout="position"
            layoutDependency={open}
            transition={MOVE}
            className="mt-1 flex min-h-14 items-center justify-between gap-3 border-t-2 border-forest text-lg font-bold text-forest"
          >
            {t("charges.total")}
            <span className="num"><bdi>{formatMoney(bill.totalPayable, bill.currency)}</bdi></span>
          </motion.p>
        ) : null}
      </LayoutGroup>
    </div>
  );
}

interface RowProps {
  id: string;
  charge: Charge;
  isOpen: boolean;
  /** Rows slide only when this changes, not when the language flips the page */
  openRow: number | null;
  onToggle: () => void;
}

function Row({ id, charge, isOpen, openRow, onToggle }: RowProps) {
  const { lang } = useLanguage();
  return (
    <motion.li layout="position" layoutDependency={openRow} transition={MOVE}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={onToggle}
        className="flex min-h-13 w-full press-row items-center gap-2.5 text-start"
      >
        <span
          className="size-3 shrink-0 rounded-full"
          style={{ background: categoryColor(charge.category) }}
        />
        {/* Labels stay exactly as printed, so people can match them to the paper bill */}
        <span lang="en" dir="auto" className="font-body font-medium">{charge.label}</span>
        <span className="leader" />
        <span className="num font-semibold"><bdi>{formatNumber(charge.amount)}</bdi></span>
        <ChevronDown
          aria-hidden
          className={`size-5 shrink-0 text-muted motion-safe:transition-transform motion-safe:duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <div id={id} hidden={!isOpen}>
        {isOpen ? (
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={MOVE}
            className="ps-5.5 pe-7 pb-4 text-muted"
          >
            {charge.explanation[lang]}
          </motion.p>
        ) : null}
      </div>
    </motion.li>
  );
}
