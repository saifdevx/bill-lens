import { useAnimate, useReducedMotion } from "motion/react";
import { createContext, use, useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Lang } from "../types";
import { fill, strings, type StringKey, type Vars } from "./strings";

interface LanguageValue {
  lang: Lang;
  /** The language just tapped. `lang` follows once the old text has faded out. */
  chosen: Lang;
  setLang: (lang: Lang) => void;
  t: (key: StringKey, vars?: Vars) => string;
}

const LanguageContext = createContext<LanguageValue | null>(null);
const STORAGE_KEY = "bill-lens:lang";

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "ur") return saved;
  } catch {
    // Storage can be blocked; fall through to the browser language
  }
  return navigator.language.toLowerCase().startsWith("ur") ? "ur" : "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState(initialLang);
  const [chosen, setChosen] = useState(lang);
  const latest = useRef(lang);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
    document.title = strings["app.title"][lang];
  }, [lang]);

  /** Fade out, swap text and direction while hidden, fade back in */
  const setLang = useCallback(
    async (next: Lang) => {
      if (next === latest.current) return;
      latest.current = next;
      setChosen(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // The choice still applies to this visit
      }
      if (!reduced) await animate(scope.current, { opacity: 0 }, { duration: 0.1 });
      // Tapped back before the fade ended: that newer tap finishes the job
      if (latest.current !== next) return;
      setLangState(next);
      if (!reduced) animate(scope.current, { opacity: 1 }, { duration: 0.18, delay: 0.03 });
    },
    [animate, reduced, scope],
  );

  const value = useMemo<LanguageValue>(
    () => ({ lang, chosen, setLang, t: (key, vars) => fill(strings[key][lang], vars) }),
    [lang, chosen, setLang],
  );

  return (
    <LanguageContext value={value}>
      <div ref={scope}>{children}</div>
    </LanguageContext>
  );
}

export function useLanguage(): LanguageValue {
  const value = use(LanguageContext);
  if (!value) throw new Error("useLanguage must be used inside LanguageProvider");
  return value;
}
