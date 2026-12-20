import { useMemo } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { strings } from "../i18n/strings";
import { canSpeak, toSentences } from "../lib/speech";
import { useReadAloud, type Script } from "../lib/useReadAloud";
import type { Flag, Lang, Lang2 } from "../types";
import { ListenButton } from "./ListenButton";

function toScript(summary: Lang2, flags: Flag[]): Script {
  const lines = (lang: Lang) => [
    ...toSentences(summary[lang]),
    ...(flags.length > 0 ? [strings["flags.title"][lang], ...flags.map((f) => f.title[lang])] : []),
  ];
  return { en: lines("en"), ur: lines("ur") };
}

/** The plain-language summary. The sentence being read aloud is marked. */
export function SummaryCard({ summary, flags }: { summary: Lang2; flags: Flag[] }) {
  const { lang } = useLanguage();
  const script = useMemo(() => toScript(summary, flags), [summary, flags]);
  const reader = useReadAloud(script, lang);
  const spoken =
    reader.lang === lang && (reader.status === "speaking" || reader.status === "paused")
      ? reader.index
      : null;

  return (
    <>
      {/* Above the text, where the sticky button at the bottom of a phone screen never covers it */}
      {canSpeak ? <ListenButton reader={reader} /> : null}
      <p className="mt-4 text-lg">
        {toSentences(summary[lang]).map((sentence, i) => (
          <span key={i}>
            <span className={i === spoken ? "rounded-sm bg-emerald/22 box-decoration-clone" : undefined}>
              {sentence}
            </span>{" "}
          </span>
        ))}
      </p>
    </>
  );
}
