import { useIsPresent } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "../types";
import { loadVoices, pickVoice, speak } from "./speech";

type Status = "idle" | "loading" | "speaking" | "paused";
type Notice = "noUrdu" | "failed" | null;

/** Both languages, because a device without an Urdu voice can be offered English */
export type Script = Record<Lang, string[]>;

interface Reading {
  status: Status;
  /** May differ from the app's language after "Listen in English" */
  lang: Lang;
  index: number;
  notice: Notice;
}

/**
 * Reads a script one sentence at a time. Pausing stops the voice and continuing repeats the
 * current sentence, because speechSynthesis.pause() does not work on Android.
 */
export function useReadAloud(script: Script, appLang: Lang) {
  const [reading, setReading] = useState<Reading>({
    status: "idle",
    lang: appLang,
    index: 0,
    notice: null,
  });
  const silence = useRef<(() => void) | null>(null);
  /** Goes up on every start, pause and stop, so late voice lists can tell they are out of date */
  const turn = useRef(0);

  const hush = useCallback(() => {
    turn.current += 1;
    silence.current?.();
    silence.current = null;
  }, []);

  const stop = useCallback(() => {
    hush();
    setReading((now) => ({ ...now, status: "idle", index: 0, notice: null }));
  }, [hush]);

  const pause = useCallback(() => {
    hush();
    setReading((now) =>
      now.status === "idle" ? now : { ...now, status: now.status === "speaking" ? "paused" : "idle" },
    );
  }, [hush]);

  const read = async (lang: Lang, from: number) => {
    hush();
    const mine = turn.current;
    const fail = (reason: "noVoice" | "failed") =>
      setReading({
        status: "idle",
        lang,
        index: 0,
        notice: reason === "noVoice" && lang === "ur" ? "noUrdu" : "failed",
      });

    let voices = loadVoices();
    if (!Array.isArray(voices)) {
      setReading({ status: "loading", lang, index: from, notice: null });
      voices = await voices;
      if (turn.current !== mine) return;
    }
    const voice = pickVoice(voices, lang);
    // Without a matching voice the browser would spell out Urdu in English, or stay silent
    if (!voice && lang === "ur") return fail("noVoice");

    const next = (index: number) => {
      const sentence = script[lang][index];
      if (sentence === undefined) {
        silence.current = null;
        setReading({ status: "idle", lang, index: 0, notice: null });
        return;
      }
      setReading({ status: "speaking", lang, index, notice: null });
      silence.current = speak(sentence, { voice, lang, onDone: () => next(index + 1), onFail: fail });
    };
    next(from);
  };

  // Switching language, or leaving the screen (at once, not after its exit animation)
  const isPresent = useIsPresent();
  useEffect(() => stop, [appLang, isPresent, stop]);

  // Chrome keeps talking after a reload or when another app is opened
  useEffect(() => {
    const onHide = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", stop);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", stop);
    };
  }, [pause, stop]);

  return {
    ...reading,
    start: () => read(appLang, 0),
    startEnglish: () => read("en", 0),
    resume: () => read(reading.lang, reading.index),
    pause,
    stop,
  };
}
