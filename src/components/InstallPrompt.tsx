import { Download } from "lucide-react";
import { motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { declineInstall, getPwa, install, subscribePwa } from "../lib/pwa";

/**
 * Offered once, after a result, and only where the browser can install (Chromium).
 * "No thanks" is remembered, so it never comes back.
 */
export function InstallPrompt() {
  const { t } = useLanguage();
  const { canInstall } = useSyncExternalStore(subscribePwa, getPwa);
  if (!canInstall) return null;
  return (
    <motion.aside
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass flex flex-col gap-4 p-5"
      aria-labelledby="install-title"
    >
      <div className="flex gap-3.5">
        <img src="/pwa-192x192.png" alt="" width={48} height={48} className="size-12 shrink-0 rounded-xl" />
        <div>
          <h2 id="install-title" className="text-lg font-bold">{t("install.title")}</h2>
          <p className="text-muted">{t("install.text")}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={declineInstall}
          className="min-h-12 rounded-button px-3 font-semibold text-muted hover:bg-forest/6"
        >
          {t("install.notNow")}
        </button>
        <button
          type="button"
          onClick={() => void install()}
          className="flex min-h-12 items-center justify-center gap-2 rounded-button bg-forest px-3 font-bold text-bg"
        >
          <Download className="size-5" aria-hidden />
          {t("install.button")}
        </button>
      </div>
    </motion.aside>
  );
}
