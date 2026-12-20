import type { Lang } from "../types";

/** Reading aloud with the voices already on the device (PRD §8.6) */
export const canSpeak = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

const VOICE_WAIT_MS = 1500;
const START_WAIT_MS = 6000;

// Some browsers only begin loading their voices when first asked
if (canSpeak) window.speechSynthesis.getVoices();

/** Voices, waiting briefly if the browser is still loading them. Empty if it never reports any. */
export function loadVoices(): SpeechSynthesisVoice[] | Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const ready = synth.getVoices();
  // Returned without a promise so speaking starts inside the tap, which iPhones require
  if (ready.length > 0) return ready;
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      synth.removeEventListener("voiceschanged", finish);
      resolve(synth.getVoices());
    };
    const timer = setTimeout(finish, VOICE_WAIT_MS);
    synth.addEventListener("voiceschanged", finish);
  });
}

/** Prefers a voice stored on the device: it works offline and starts sooner. */
export function pickVoice(voices: SpeechSynthesisVoice[], lang: Lang): SpeechSynthesisVoice | null {
  // Android writes "ur_PK", other systems "ur-PK"
  const matches = voices.filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === lang);
  return matches.find((v) => v.localService) ?? matches[0] ?? null;
}

/** Splits after . ! ? or the Urdu full stop, but not after "Rs." */
export const toSentences = (text: string): string[] =>
  text
    .replace(/(\S*[.!?۔؟])\s+/g, (match, word: string) => (/^rs\.$/i.test(word) ? match : `${word}\n`))
    .split("\n")
    .filter((sentence) => sentence.trim() !== "");

const RUPEES: Record<Lang, string> = { en: "rupees", ur: "روپے" };

/** "Rs 18,954" becomes "18954 rupees"; commas make some voices read two numbers. */
export const toSpoken = (text: string, lang: Lang): string =>
  text
    .replace(/\bRs\.?\s*(\d+(?:,\d+)*(?:\.\d+)?)/gi, (_, amount: string) => `${amount} ${RUPEES[lang]}`)
    .replace(/(\d),(?=\d)/g, "$1");

interface SpeakOptions {
  voice: SpeechSynthesisVoice | null;
  lang: Lang;
  onDone: () => void;
  /** `noVoice` means the device listed the language but cannot speak it */
  onFail: (reason: "noVoice" | "failed") => void;
}

// Chrome can drop an utterance, and its events, if nothing holds on to it
let current: SpeechSynthesisUtterance | null = null;

/** Speaks one sentence. Returns a function that silences it; no callback fires after that. */
export function speak(text: string, { voice, lang, onDone, onFail }: SpeakOptions): () => void {
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(toSpoken(text, lang));
  utterance.voice = voice;
  utterance.lang = voice?.lang.replace("_", "-") ?? (lang === "ur" ? "ur-PK" : "en-US");
  utterance.rate = 0.95;

  let settled = false;
  const settle = (then?: () => void) => {
    if (settled) return;
    settled = true;
    clearTimeout(watchdog);
    then?.();
  };
  const cancel = () => {
    settle();
    synth.cancel();
  };
  // Some devices accept the request and then never speak or report an error
  const watchdog = setTimeout(
    () =>
      settle(() => {
        synth.cancel();
        onFail("failed");
      }),
    START_WAIT_MS,
  );

  utterance.onstart = () => clearTimeout(watchdog);
  utterance.onend = () => settle(onDone);
  utterance.onerror = ({ error }) =>
    settle(() =>
      onFail(error === "language-unavailable" || error === "voice-unavailable" ? "noVoice" : "failed"),
    );

  current = utterance;
  synth.resume();
  synth.speak(current);
  return cancel;
}
