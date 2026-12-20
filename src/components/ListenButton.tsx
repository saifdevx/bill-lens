import { LoaderCircle, Pause, Play, Square } from "lucide-react";
import { motion } from "motion/react";
import { useLanguage } from "../i18n/LanguageContext";
import type { useReadAloud } from "../lib/useReadAloud";

/** The message can open behind the sticky button on a phone, so bring it into view. */
const reveal = (node: HTMLElement | null) => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  node?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
};

/** Listen, then Pause or Continue, with Stop beside it while there is something to stop */
export function ListenButton({ reader }: { reader: ReturnType<typeof useReadAloud> }) {
  const { t } = useLanguage();
  const { status, notice } = reader;

  const main = {
    idle: { label: t("listen.start"), icon: <Play className="size-5 fill-current" aria-hidden />, onClick: reader.start },
    loading: {
      label: t("listen.loading"),
      icon: <LoaderCircle className="size-5 motion-safe:animate-spin" aria-hidden />,
      onClick: reader.stop,
    },
    speaking: { label: t("listen.pause"), icon: <Waveform />, onClick: reader.pause },
    paused: {
      label: t("listen.resume"),
      icon: <Play className="size-5 fill-current" aria-hidden />,
      onClick: reader.resume,
    },
  }[status];

  return (
    <div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={main.onClick}
          className="flex min-h-12 items-center gap-2.5 rounded-full bg-forest px-5 font-bold text-white"
        >
          {main.icon}
          {main.label}
          {status === "speaking" ? <Pause className="size-4.5 fill-current" aria-hidden /> : null}
        </button>
        {status === "speaking" || status === "paused" ? (
          <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
            <button
              type="button"
              aria-label={t("listen.stop")}
              title={t("listen.stop")}
              onClick={reader.stop}
              className="flex size-12 items-center justify-center rounded-full bg-forest/8 text-forest hover:bg-forest/14"
            >
              <Square className="size-4.5 fill-current" aria-hidden />
            </button>
          </motion.span>
        ) : null}
      </div>

      {/* Always present, so screen readers announce the message when it arrives */}
      <div role="status">
        {notice !== null ? (
          <motion.div
            ref={reveal}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 rounded-2xl bg-[#e0f0ff] p-4"
          >
            <p>{t(notice === "noUrdu" ? "listen.noUrdu" : "listen.failed")}</p>
            {notice === "noUrdu" ? (
              <button
                type="button"
                onClick={reader.startEnglish}
                className="mt-3 flex min-h-12 items-center gap-2 rounded-full bg-white px-5 font-bold text-forest"
              >
                <Play className="size-4.5 fill-current" aria-hidden />
                {t("listen.inEnglish")}
              </button>
            ) : null}
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}

function Waveform() {
  return (
    <span aria-hidden className="flex h-5 w-5 items-center justify-between">
      <span className="wave-bar" />
      <span className="wave-bar" />
      <span className="wave-bar" />
      <span className="wave-bar" />
    </span>
  );
}
