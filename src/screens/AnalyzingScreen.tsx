import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import type { StringKey } from "../i18n/strings";
import { SCREEN } from "../lib/motion";

/** The sample needs about 3 s, so it shows three of the five messages long enough to read. */
const SAMPLE_STEPS: StringKey[] = ["analyzing.1", "analyzing.2", "analyzing.4"];
const STEP_MS = 1000;

interface Props {
  imageUrl: string;
  onDone: () => void;
  onCancel: () => void;
}

export function AnalyzingScreen({ imageUrl, onDone, onCancel }: Props) {
  const { t } = useLanguage();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = setTimeout(() => {
      if (step < SAMPLE_STEPS.length - 1) setStep(step + 1);
      else onDone();
    }, STEP_MS);
    return () => clearTimeout(id);
  }, [step, onDone]);

  const status = SAMPLE_STEPS[step] ?? "analyzing.1";
  return (
    <motion.main
      exit={{ opacity: 0, y: -16 }}
      transition={{ ...SCREEN, duration: 0.2 }}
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
        <motion.img
          layoutId="bill"
          src={imageUrl}
          alt={t("analyzing.billAlt")}
          width={600}
          height={880}
          style={{ rotate: 0, borderRadius: 16 }}
          transition={{ type: "spring", stiffness: 200, damping: 26 }}
          className="relative block h-auto w-full shadow-[0_24px_48px_-20px_rgba(91,61,224,0.6)]"
        />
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

      <div role="status" className="mt-9 flex min-h-12 items-center text-center">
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
      <button
        type="button"
        onClick={onCancel}
        className="mt-3 min-h-12 rounded-button px-6 font-semibold text-muted hover:bg-forest/6"
      >
        {t("analyzing.cancel")}
      </button>
    </motion.main>
  );
}
