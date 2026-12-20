import { CircleAlert, Info, TriangleAlert, type LucideIcon } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import type { Flag, Severity } from "../types";

const LOOK: Record<Severity, { Icon: LucideIcon; card: string; icon: string; ink: string }> = {
  alert: { Icon: CircleAlert, card: "bg-[#ffe6e2]", icon: "bg-coral text-forest", ink: "text-coral-ink" },
  warning: { Icon: TriangleAlert, card: "bg-[#fff1cc]", icon: "bg-amber text-forest", ink: "text-amber-ink" },
  info: { Icon: Info, card: "bg-[#e0f0ff]", icon: "bg-sky text-forest", ink: "text-sky-ink" },
};

export function FlagCard({ flag }: { flag: Flag }) {
  const { lang, t } = useLanguage();
  const { Icon, card, icon, ink } = LOOK[flag.severity];
  return (
    <li className={`flex gap-3.5 rounded-card p-5 ${card}`}>
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${icon}`}>
        <Icon className="size-5.5" aria-hidden />
      </span>
      <div className="min-w-0">
        <h3 className="text-lg font-bold">
          <span className="sr-only">{t(`severity.${flag.severity}`)}: </span>
          {flag.title[lang]}
        </h3>
        <p className="mt-1">{flag.detail[lang]}</p>
        <p className={`mt-3 text-sm font-bold ${ink}`}>{t("flags.action")}</p>
        <p>{flag.action[lang]}</p>
      </div>
    </li>
  );
}
