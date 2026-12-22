import { ScanLine } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useId, useMemo, useRef, type ReactNode } from "react";
import { ChargeAccordion } from "../components/ChargeAccordion";
import { DonutChart } from "../components/DonutChart";
import { FlagCard } from "../components/FlagCard";
import { InstallPrompt } from "../components/InstallPrompt";
import { LowConfidence } from "../components/LowConfidence";
import { PrimaryButton } from "../components/PrimaryButton";
import { SavingTips } from "../components/SavingTips";
import { ShareButton } from "../components/ShareButton";
import { SummaryCard } from "../components/SummaryCard";
import { TotalCard } from "../components/TotalCard";
import { TrendChart } from "../components/TrendChart";
import { useLanguage } from "../i18n/LanguageContext";
import { analyseUsage, mergeFlags } from "../lib/checks";
import { SCREEN, rise, screenExit, stagger } from "../lib/motion";
import { playAlert } from "../lib/sound";
import type { BillAnalysis } from "../types";

interface Props {
  bill: BillAnalysis;
  isSample: boolean;
  onTrySample: () => void;
  onHome: () => void;
}

export function ResultsScreen({ bill, isSample, onTrySample, onHome }: Props) {
  const { lang, t } = useLanguage();
  const usage = useMemo(() => analyseUsage(bill), [bill]);
  const flags = useMemo(() => mergeFlags(bill), [bill]);

  // The button that led here is gone, so move focus to the new content
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  return (
    <motion.main exit={screenExit}>
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="shown"
        className="mx-auto max-w-[600px] space-y-9 px-5 pt-3 pb-10"
      >
        <motion.div variants={rise}>
          <h1 ref={heading} tabIndex={-1} className="sr-only">{t("results.title")}</h1>
          <TotalCard bill={bill} isSample={isSample} />
          {bill.totalPayable !== null ? <ShareButton bill={bill} flags={flags} isSample={isSample} /> : null}
        </motion.div>

        {bill.confidence === "low" ? (
          <motion.div variants={rise}>
            <LowConfidence onRetry={onHome} onTrySample={onTrySample} />
          </motion.div>
        ) : null}

        {bill.summary[lang] ? (
          <Section title={t("summary.title")}>
            <SummaryCard summary={bill.summary} flags={flags} />
          </Section>
        ) : null}
        {bill.charges.length > 0 ? (
          <Section title={t("donut.title")}>
            <DonutChart bill={bill} />
          </Section>
        ) : null}
        <Section title={t("trend.title")}>
          <TrendChart usage={usage} />
        </Section>
        {flags.length > 0 ? (
          <Section title={t("flags.title")}>
            <ul className="space-y-3">
              {/* Alerts are sorted first, so only the first card can need the tone */}
              {flags.map((flag, i) => (
                <FlagCard
                  key={flag.title.en}
                  flag={flag}
                  onSeen={i === 0 && flag.severity === "alert" ? playAlert : undefined}
                />
              ))}
            </ul>
          </Section>
        ) : null}
        {bill.charges.length > 0 ? (
          <Section title={t("charges.title")}>
            <ChargeAccordion bill={bill} />
          </Section>
        ) : null}
        {bill.tips.length > 0 ? (
          <Section title={t("tips.title")}>
            <SavingTips tips={bill.tips} />
          </Section>
        ) : null}

        <motion.p variants={rise} className="text-center text-sm text-muted">
          {t(isSample ? "results.sampleFootnote" : "results.footnote")}
        </motion.p>
        <InstallPrompt />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ ...SCREEN, delay: 0.3 }}
        className="sticky bottom-0 bg-linear-to-t from-bg via-bg/90 to-transparent px-5 pt-5 pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto max-w-[560px]">
          <PrimaryButton onClick={onHome}>
            <ScanLine className="size-5.5" aria-hidden />
            {t(isSample ? "results.tryYours" : "results.scanAnother")}
          </PrimaryButton>
        </div>
      </motion.div>
    </motion.main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <motion.section variants={rise} aria-labelledby={id}>
      <h2 id={id} className="mb-3 text-xl">{title}</h2>
      {children}
    </motion.section>
  );
}
