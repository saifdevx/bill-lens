import {
  CalendarClock,
  CloudOff,
  FileQuestion,
  FileX,
  Hourglass,
  ImageOff,
  RotateCcw,
  ServerCrash,
  Timer,
  Unplug,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { BillPicker } from "../components/BillPicker";
import { PrimaryButton } from "../components/PrimaryButton";
import { SampleButton } from "../components/SampleButton";
import { useLanguage } from "../i18n/LanguageContext";
import { canRetrySameFile, type BillErrorCode } from "../lib/billError";
import { screenFade } from "../lib/motion";

const ICONS: Record<BillErrorCode, LucideIcon> = {
  BAD_FILE: FileX,
  TOO_LARGE: FileX,
  NOT_BILL: FileQuestion,
  NOT_ELECTRICITY: FileQuestion,
  UNREADABLE: ImageOff,
  RATE_LIMIT: Hourglass,
  QUOTA: CalendarClock,
  OFFLINE: WifiOff,
  UNREACHABLE: CloudOff,
  TIMEOUT: Timer,
  INTERRUPTED: Unplug,
  SERVER: ServerCrash,
};

interface Props {
  code: BillErrorCode;
  /** Sends the same file again */
  onRetry: () => void;
  onPick: (file: File) => void;
  onTrySample: () => void;
  onHome: () => void;
}

export function ErrorScreen({ code, onRetry, onPick, onTrySample, onHome }: Props) {
  const { t } = useLanguage();
  const Icon = ICONS[code];

  // Moving focus here also makes screen readers announce the problem
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <motion.main
      {...screenFade}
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
        {canRetrySameFile(code) ? (
          <PrimaryButton onClick={onRetry}>
            <RotateCcw className="size-5.5 shrink-0" aria-hidden />
            {t("error.tryAgain")}
          </PrimaryButton>
        ) : (
          <BillPicker onPick={onPick} />
        )}
        <SampleButton onClick={onTrySample} />
        <button
          type="button"
          onClick={onHome}
          className="min-h-12 rounded-button px-6 font-semibold text-muted hover:bg-forest/6"
        >
          {t("error.home")}
        </button>
      </div>
    </motion.main>
  );
}
