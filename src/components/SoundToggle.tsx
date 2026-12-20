import { Volume2, VolumeX } from "lucide-react";
import { motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { isMuted, setMuted, subscribeMuted } from "../lib/sound";

export function SoundToggle() {
  const { t } = useLanguage();
  const muted = useSyncExternalStore(subscribeMuted, isMuted);
  const Icon = muted ? VolumeX : Volume2;
  return (
    <button
      type="button"
      aria-pressed={!muted}
      aria-label={t("app.sound")}
      title={t(muted ? "app.soundOff" : "app.soundOn")}
      onClick={() => setMuted(!muted)}
      className={`flex size-12 shrink-0 items-center justify-center rounded-full hover:bg-forest/8 ${
        muted ? "text-muted" : "text-forest"
      }`}
    >
      <motion.span
        key={String(muted)}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.18 }}
      >
        <Icon className="size-6" aria-hidden />
      </motion.span>
    </button>
  );
}
