import { motion } from "motion/react";
import { useLanguage } from "../i18n/LanguageContext";
import type { Lang } from "../types";
import { Logo } from "./Logo";

/** Each language is written in its own script, so these two labels are never translated. */
const LANGUAGES: { id: Lang; label: string; className: string }[] = [
  { id: "en", label: "EN", className: "text-[0.9375rem]" },
  { id: "ur", label: "اردو", className: "text-[1.0625rem] leading-none pb-1.5" },
];

export function TopBar() {
  const { lang, setLang, t } = useLanguage();
  return (
    <header className="mx-auto flex max-w-5xl items-center justify-between px-5 pt-4 pb-2">
      <div className="flex items-center gap-2.5">
        <Logo className="size-10" />
        <span className="font-display text-lg font-bold text-forest">{t("app.name")}</span>
      </div>
      <div
        role="group"
        aria-label={t("app.language")}
        dir="ltr"
        className="flex rounded-full bg-forest/8 p-1"
      >
        {LANGUAGES.map(({ id, label, className }) => (
          <button
            key={id}
            type="button"
            lang={id}
            aria-pressed={lang === id}
            onClick={() => setLang(id)}
            className={`relative h-12 min-w-14 rounded-full px-3 font-semibold text-forest ${className}`}
          >
            {lang === id ? (
              <motion.span
                layoutId="language-pill"
                className="absolute inset-0 rounded-full bg-white shadow-sm"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            ) : null}
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>
    </header>
  );
}
