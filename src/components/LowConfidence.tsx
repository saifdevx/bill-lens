import { ScanSearch } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { SampleButton } from "./SampleButton";
import { SecondaryButton } from "./SecondaryButton";

/** Shown above results the AI was unsure about. The results stay, because part of them may help. */
export function LowConfidence({ onRetry, onTrySample }: { onRetry: () => void; onTrySample: () => void }) {
  const { t } = useLanguage();
  return (
    <div className="rounded-card bg-tint-amber p-5">
      <p className="flex gap-3 font-medium">
        <ScanSearch className="size-6 shrink-0 text-amber-ink rtl:mt-1.5" aria-hidden />
        {t("results.lowConfidence")}
      </p>
      <div className="mt-4 space-y-2.5">
        <SecondaryButton onClick={onRetry}>{t("results.newPhoto")}</SecondaryButton>
        <SampleButton onClick={onTrySample} />
      </div>
    </div>
  );
}
