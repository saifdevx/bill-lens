import { useLanguage } from "../i18n/LanguageContext";
import type { Lang } from "../types";
import { Logo } from "./Logo";
import { SoundToggle } from "./SoundToggle";
import { ThemeToggle } from "./ThemeToggle";

/** Each language is written in its own script, so these two labels are never translated. */
const LANGUAGES: { id: Lang; label: string; className: string }[] = [
  { id: "en", label: "EN", className: "text-[0.9375rem]" },
  { id: "ur", label: "اردو", className: "text-[1.0625rem] leading-none pb-1.5" },
];

export function TopBar() {
  const { chosen, setLang, t } = useLanguage();
  return (
    <header className="mx-auto flex max-w-5xl items-center justify-between pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1.25rem,env(safe-area-inset-right))] pb-2 pl-[max(1.25rem,env(safe-area-inset-left))]">
      <div className="flex min-w-0 items-center gap-2.5">
        <Logo className="size-10 shrink-0" />
        {/* Four controls fill a 360px bar, so the logo stands alone on the narrowest phones */}
        <span translate="no" className="font-display text-lg font-bold text-forest max-[399px]:sr-only">{t("app.name")}</span>
      </div>
      <div className="flex items-center gap-0.5">
        <ThemeToggle />
        <SoundToggle />
        <div
          role="group"
          aria-label={t("app.language")}
          dir="ltr"
          className="relative ms-1.5 flex rounded-full bg-forest/8 p-1"
        >
          {/* Moves inside the switch only. A shared layoutId would fly across the bar when it flips sides. */}
          <span
            aria-hidden
            className={`absolute top-1 left-1 h-12 w-14 rounded-full bg-surface shadow-sm motion-safe:transition-transform motion-safe:duration-200 ${
              chosen === "ur" ? "translate-x-full" : ""
            }`}
          />
          {LANGUAGES.map(({ id, label, className }) => (
            <button
              key={id}
              type="button"
              lang={id}
              aria-pressed={chosen === id}
              data-sound="tick"
              onClick={() => setLang(id)}
              className={`relative press-still h-12 w-14 rounded-full font-semibold text-forest ${className}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
