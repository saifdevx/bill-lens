import { Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { LensBill } from "../components/LensBill";
import { PrimaryButton } from "../components/PrimaryButton";
import { useLanguage } from "../i18n/LanguageContext";
import { SCREEN } from "../lib/motion";
import { sampleImageUrl } from "../sample";

/** Everything fades on exit except the bill itself, which travels to the next screen. */
const fade = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
  transition: SCREEN,
};

export function HomeScreen({ onTrySample }: { onTrySample: () => void }) {
  const { t } = useLanguage();
  return (
    <main className="mx-auto grid max-w-5xl gap-x-12 px-5 pt-4 pb-8 lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[1fr_auto_auto_1fr] lg:pt-8">
      <motion.div {...fade} className="text-center lg:row-start-2 lg:text-start">
        <h1 className="text-3xl font-bold lg:text-5xl">{t("home.headline")}</h1>
        <p className="mt-2 text-lg text-muted lg:mt-4">{t("home.tagline")}</p>
      </motion.div>

      <div className="py-6 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:self-center">
        <LensBill imageUrl={sampleImageUrl} />
      </div>

      <motion.div {...fade} className="lg:row-start-3 lg:mt-4 lg:max-w-md">
        <PrimaryButton pulse onClick={onTrySample}>
          <Sparkles className="size-5.5 shrink-0" aria-hidden />
          {t("home.sample")}
        </PrimaryButton>
        <p className="mt-3 text-center text-sm text-muted lg:text-start">{t("home.sampleNote")}</p>
        <ul className="mt-6 flex flex-wrap justify-center gap-2 lg:justify-start">
          {(["home.chip.charges", "home.chip.languages", "home.chip.trend"] as const).map((key) => (
            <li key={key} className="rounded-full bg-emerald/12 px-3.5 py-1.5 text-sm font-medium text-forest">
              {t(key)}
            </li>
          ))}
        </ul>
      </motion.div>

      <motion.footer {...fade} className="mt-10 text-center text-sm text-muted lg:col-span-2">
        <PakistanFlag />
        {t("home.footer")}
      </motion.footer>
    </main>
  );
}

/** Drawn, because Windows shows the flag emoji as the letters "PK" */
function PakistanFlag() {
  return (
    <svg viewBox="0 0 30 20" className="me-2 inline-block h-3.5 rounded-[2px] ring-1 ring-forest/15" aria-hidden>
      <path d="M0 0h30v20H0z" fill="#fff" />
      <path d="M7.500 0H30v20H7.500z" fill="var(--color-forest)" />
      <circle cx="18.300" cy="10.300" r="5.800" fill="#fff" />
      <circle cx="19.900" cy="8.900" r="5.300" fill="var(--color-forest)" />
      <path d="m22 5.200.700 1.500 1.600.100-1.200 1.100.400 1.600-1.500-.800-1.400.900.300-1.700-1.200-1.100 1.600-.200z" fill="#fff" />
    </svg>
  );
}
