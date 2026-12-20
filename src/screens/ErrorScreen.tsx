import { FileQuestion, Hourglass, ImageOff, RotateCcw, Sparkles, Unplug, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { PrimaryButton } from "../components/PrimaryButton";
import { SecondaryButton } from "../components/SecondaryButton";
import { useLanguage } from "../i18n/LanguageContext";
import { canRetrySameFile, type BillErrorCode } from "../lib/billError";
import { SCREEN } from "../lib/motion";

const ICONS: Record<BillErrorCode, LucideIcon> = {
  BAD_FILE: ImageOff,
  NOT_BILL: FileQuestion,
  NOT_ELECTRICITY: FileQuestion,
  UNREADABLE: ImageOff,
  RATE_LIMIT: Hourglass,
  NETWORK: Unplug,
  SERVER: Unplug,
};

interface Props {
  code: BillErrorCode;
  onRetry: () => void;
  onTrySample: () => void;
  onHome: () => void;
}

export function ErrorScreen({ code, onRetry, onTrySample, onHome }: Props) {
  const { t } = useLanguage();
  const Icon = ICONS[code];
  const retriable = canRetrySameFile(code);

  // Moving focus here also makes screen readers announce the problem
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <motion.main
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={SCREEN}
      className="mx-auto flex max-w-md flex-col items-center px-5 pt-12 pb-10 text-center"
    >
      <span className="flex size-24 items-center justify-center rounded-full bg-amber/30">
        <Icon className="size-11 text-forest" strokeWidth={1.75} aria-hidden />
      </span>
      <h1 ref={heading} tabIndex={-1} className="mt-6 text-xl outline-none">
        {t(`error.${code}.title`)}
      </h1>
      <p className="mt-2 text-lg text-muted">{t(`error.${code}.text`)}</p>
      <div className="mt-8 w-full space-y-3">
        <PrimaryButton onClick={retriable ? onRetry : onHome}>
          <RotateCcw className="size-5.5 shrink-0" aria-hidden />
          {t(retriable ? "error.tryAgain" : "error.chooseAnother")}
        </PrimaryButton>
        <SecondaryButton onClick={onTrySample}>
          <Sparkles className="size-5 shrink-0" aria-hidden />
          {t("home.sample")}
        </SecondaryButton>
        {retriable ? (
          <button
            type="button"
            onClick={onHome}
            className="min-h-12 rounded-button px-6 font-semibold text-muted hover:bg-forest/6"
          >
            {t("error.home")}
          </button>
        ) : null}
      </div>
    </motion.main>
  );
}
