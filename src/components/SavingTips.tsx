import { Leaf } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import type { Lang2 } from "../types";

export function SavingTips({ tips }: { tips: Lang2[] }) {
  const { lang } = useLanguage();
  return (
    <ul className="glass divide-y divide-forest/10 px-5">
      {tips.map((tip) => (
        <li key={tip.en} className="flex gap-3.5 py-4">
          <Leaf className="mt-0.5 size-5.5 shrink-0 text-emerald-ink rtl:mt-2" aria-hidden />
          <p>{tip[lang]}</p>
        </li>
      ))}
    </ul>
  );
}
