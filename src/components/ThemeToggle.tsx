import { Moon, Sun } from "lucide-react";
import { motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { getTheme, setTheme, subscribeTheme } from "../lib/theme";

export function ThemeToggle() {
  const { t } = useLanguage();
  const theme = useSyncExternalStore(subscribeTheme, getTheme);
  const dark = theme === "dark";
  const Icon = dark ? Moon : Sun;
  return (
    <button
      type="button"
      aria-pressed={dark}
      aria-label={t("app.darkMode")}
      title={t(dark ? "app.darkOn" : "app.darkOff")}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="flex size-12 shrink-0 items-center justify-center rounded-full text-forest hover:bg-forest/8"
    >
      <motion.span
        key={theme}
        initial={{ opacity: 0, scale: 0.6, rotate: -40 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.2 }}
      >
        <Icon className="size-6" aria-hidden />
      </motion.span>
    </button>
  );
}
