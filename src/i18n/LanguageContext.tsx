import { useAnimate, useReducedMotion } from "motion/react";
import { createContext, use, useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import type { Lang } from "../types";
import { fill, strings, type StringKey, type Vars } from "./strings";

interface LanguageValue {
  lang: Lang;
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
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
    document.title = strings["app.title"][lang];
  }, [lang]);

  /** Fade out, swap text and direction while hidden, fade back in (200 ms in all) */
  const setLang = useCallback(
    async (next: Lang) => {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // The choice still applies to this visit
      }
      if (!reduced) await animate(scope.current, { opacity: 0 }, { duration: 0.1 });
      setLangState(next);
      if (!reduced) animate(scope.current, { opacity: 1 }, { duration: 0.1, delay: 0.03 });
    },
    [animate, reduced, scope],
  );

  const value = useMemo<LanguageValue>(
    () => ({ lang, setLang, t: (key, vars) => fill(strings[key][lang], vars) }),
    [lang, setLang],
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
