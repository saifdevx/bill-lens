import { FileText } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { SampleButton } from "../components/SampleButton";
import { useLanguage } from "../i18n/LanguageContext";
import type { StringKey } from "../i18n/strings";
import { SCREEN, screenExit } from "../lib/motion";

const STEPS: StringKey[] = [
  "analyzing.1",
  "analyzing.2",
  "analyzing.3",
  "analyzing.4",
  "analyzing.5",
];
const STEP_MS = 1800;
/** The sample takes 3 s, so it shows three of the five messages long enough to read. */
const SAMPLE_STEPS: StringKey[] = ["analyzing.1", "analyzing.2", "analyzing.4"];
const SAMPLE_STEP_MS = 1000;
const SLOW_MS = 25_000;

interface Props {
  /** null for a PDF, which is shown as a card */
  imageUrl: string | null;
  isSample: boolean;
  onTrySample: () => void;
  onCancel: () => void;
}

export function AnalyzingScreen({ imageUrl, isSample, onTrySample, onCancel }: Props) {
  const { t } = useLanguage();
  const [step, setStep] = useState(0);
  const steps = isSample ? SAMPLE_STEPS : STEPS;
  const stepMs = isSample ? SAMPLE_STEP_MS : STEP_MS;
  const isSlow = step * stepMs >= SLOW_MS;

  useEffect(() => {
    if (isSlow) return;
    const id = setInterval(() => setStep((n) => n + 1), stepMs);
    return () => clearInterval(id);
  }, [stepMs, isSlow]);

  const status = isSlow ? "analyzing.slow" : (steps[step % steps.length] ?? "analyzing.1");
  return (
    <motion.main
      exit={screenExit}
      className="mx-auto flex max-w-md flex-col items-center overflow-x-clip px-5 pt-6 pb-8"
    >
      <h1 className="sr-only">{t("analyzing.title")}</h1>
      <div className="relative w-60">
        <motion.div
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute -inset-16"
        >
          <div className="glow size-full rounded-full bg-[radial-gradient(closest-side,rgba(124,92,255,0.6),transparent)]" />
        </motion.div>
        {/* Every bill gets the same frame as the one on Home, so the move between them never distorts */}
        <motion.div
          layoutId="bill"
          layoutDependency="analyzing"
          style={{ rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 26 }}
          className="relative aspect-[600/880] w-full overflow-hidden rounded-2xl bg-white shadow-[0_24px_48px_-20px_rgba(91,61,224,0.6)]"
        >
          {imageUrl !== null ? (
            <img
              src={imageUrl}
              alt={t("analyzing.billAlt")}
              className="size-full object-cover object-top"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-3 text-forest">
              <FileText className="size-16" strokeWidth={1.5} aria-hidden />
              <span className="text-lg font-semibold">{t("analyzing.pdf")}</span>
            </div>
          )}
        </motion.div>
        <motion.div
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="absolute inset-0 overflow-hidden rounded-2xl"
        >
          <div className="scan absolute inset-0">
            <div className="absolute inset-x-0 bottom-1 h-2/5 bg-linear-to-t from-emerald/45 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-emerald to-violet shadow-[0_0_18px_3px_rgba(124,92,255,0.75)]" />
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SCREEN}
        className="mt-9 flex flex-col items-center"
      >
        <div role="status" className="flex min-h-12 items-center text-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={status}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              className="text-lg font-semibold text-violet-ink"
            >
              {t(status)}
            </motion.p>
          </AnimatePresence>
        </div>
        {isSlow && !isSample ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
            <SampleButton onClick={onTrySample} />
          </motion.div>
        ) : null}
        <button
          type="button"
          onClick={onCancel}
          className="mt-3 min-h-12 rounded-button px-6 font-semibold text-muted hover:bg-forest/6"
        >
          {t("analyzing.cancel")}
        </button>
      </motion.div>
    </motion.main>
  );
}
