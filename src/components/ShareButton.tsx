import { LoaderCircle, Share2 } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import type { BillAnalysis, Flag, Lang } from "../types";

interface Props {
  bill: BillAnalysis;
  flags: Flag[];
  isSample: boolean;
}

type Status = "idle" | "busy" | "saved" | "failed";

/** Shares a summary image made on this phone. No server, no AI call, no personal data. */
export function ShareButton({ bill, flags, isSample }: Props) {
  const { lang, t } = useLanguage();
  const [status, setStatus] = useState<Status>("idle");
  const prepared = useRef<{ lang: Lang; file: Promise<File> } | null>(null);

  const build = useCallback(
    (forLang: Lang) => import("../lib/shareCard").then((m) => m.makeShareCard({ bill, flags, isSample, lang: forLang })),
    [bill, flags, isSample],
  );

  // Made ahead of the tap: Safari opens the share sheet only right after one, not after a wait
  useEffect(() => {
    setStatus("idle");
    const id = setTimeout(() => {
      const file = build(lang);
      file.catch(() => undefined);
      prepared.current = { lang, file };
    }, 1500);
    return () => clearTimeout(id);
  }, [build, lang]);

  async function share() {
    setStatus("busy");
    try {
      const ready = prepared.current;
      const file = await (ready?.lang === lang ? ready.file : build(lang));
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: t("share.title") });
          setStatus("idle");
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") {
            setStatus("idle");
            return;
          }
          // Not allowed here (for example, too long after the tap): save it instead
        }
      }
      download(file);
      setStatus("saved");
    } catch {
      prepared.current = null;
      setStatus("failed");
    }
  }

  const busy = status === "busy";
  return (
    <div className="mt-4 flex flex-col items-center text-center">
      <button
        type="button"
        onClick={share}
        disabled={busy}
        aria-busy={busy}
        className="flex min-h-12 items-center gap-2.5 rounded-full bg-forest/8 px-6 font-bold text-forest hover:bg-forest/14 disabled:cursor-wait"
      >
        {busy ? (
          <LoaderCircle className="size-5 motion-safe:animate-spin" aria-hidden />
        ) : (
          <Share2 className="size-5" aria-hidden />
        )}
        {t(busy ? "share.making" : "share.button")}
      </button>
      <p className="mt-2 max-w-sm text-sm text-muted">{t("share.private")}</p>
      <div role="status">
        {status === "saved" || status === "failed" ? (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-2 text-sm font-semibold ${status === "failed" ? "text-coral-ink" : "text-emerald-ink"}`}
          >
            {t(status === "saved" ? "share.saved" : "share.failed")}
          </motion.p>
        ) : null}
      </div>
    </div>
  );
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
