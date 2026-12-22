import { RefreshCw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { applyUpdate, getPwa, postponeUpdate, subscribePwa } from "../lib/pwa";

/** Appears when a new version is ready. Nothing changes until the person taps Update. */
export function UpdateToast() {
  const { t } = useLanguage();
  const { updateReady } = useSyncExternalStore(subscribePwa, getPwa);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <AnimatePresence>
        {updateReady ? (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="pointer-events-auto mx-auto max-w-md rounded-card bg-deep p-4 text-white shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
          >
            <p className="flex items-center gap-3 font-semibold">
              <RefreshCw className="size-5 shrink-0 text-amber" aria-hidden />
              {t("pwa.updateReady")}
            </p>
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={postponeUpdate}
                className="min-h-12 rounded-button px-4 font-semibold text-white/85 hover:bg-white/10"
              >
                {t("pwa.later")}
              </button>
              <button
                type="button"
                onClick={applyUpdate}
                className="min-h-12 rounded-button bg-amber px-5 font-bold text-deep"
              >
                {t("pwa.update")}
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
