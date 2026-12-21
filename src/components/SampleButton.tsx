import { Sparkles } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

/** The way out of every dead end. It never uses the network, so it always works. */
export function SampleButton({ onClick }: { onClick: () => void }) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-13 w-full items-center justify-center gap-2 rounded-button bg-emerald/14 px-5 font-bold text-forest hover:bg-emerald/22"
    >
      <Sparkles className="size-5 shrink-0 text-emerald-ink" aria-hidden />
      {t("home.sample")}
    </button>
  );
}
