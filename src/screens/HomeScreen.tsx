import { Lock } from "lucide-react";
import { motion } from "motion/react";
import { BillPicker } from "../components/BillPicker";
import { LensBill } from "../components/LensBill";
import { SampleButton } from "../components/SampleButton";
import { useLanguage } from "../i18n/LanguageContext";
import { screenFade } from "../lib/motion";
import { canSpeak } from "../lib/speech";
import { sampleImageUrl } from "../sample";

const CHIPS = [
  "home.chip.charges",
  "home.chip.languages",
  canSpeak ? "home.chip.listen" : "home.chip.trend",
] as const;

interface Props {
  /** The bill is on its way back from the Analyzing screen */
  hasBill: boolean;
  onPick: (file: File) => void;
  onTrySample: () => void;
}

/** Everything fades on exit except the bill itself, which travels to the next screen. */
export function HomeScreen({ hasBill, onPick, onTrySample }: Props) {
  const { t } = useLanguage();
  return (
    <main className="mx-auto grid max-w-5xl gap-x-12 px-5 pt-4 pb-8 lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[1fr_auto_auto_1fr] lg:pt-8">
      <motion.div {...screenFade} className="text-center lg:row-start-2 lg:text-start">
        <h1 className="text-3xl font-bold lg:text-5xl">{t("home.headline")}</h1>
        <p className="mt-2 text-lg text-muted lg:mt-4">{t("home.tagline")}</p>
      </motion.div>

      <div className="py-6 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:self-center">
        <LensBill imageUrl={sampleImageUrl} fadeIn={!hasBill} />
      </div>

      <motion.div {...screenFade} className="lg:row-start-3 lg:mt-4 lg:max-w-md">
        <BillPicker onPick={onPick} />
        <div className="mt-3">
          <SampleButton onClick={onTrySample} />
        </div>
        <p className="mt-4 flex gap-2 text-sm text-muted">
          <Lock className="mt-0.5 size-4 shrink-0 rtl:mt-2" aria-hidden />
          {t("home.privacy")}
        </p>
        <ul className="mt-6 flex flex-wrap justify-center gap-2 lg:justify-start">
          {CHIPS.map((key) => (
            <li key={key} className="rounded-full bg-emerald/12 px-3.5 py-1.5 text-sm font-medium text-forest">
              {t(key)}
            </li>
          ))}
        </ul>
      </motion.div>

      <motion.footer {...screenFade} className="mt-10 text-center text-sm text-muted lg:col-span-2">
        <PakistanFlag />
        {t("home.footer")}
        <span className="mt-1 block font-semibold text-violet-ink">{t("home.gemini")}</span>
        <a
          href="https://github.com/saifdevx/bill-lens"
          target="_blank"
          rel="noreferrer"
          className="mt-1 inline-flex min-h-12 items-center font-semibold text-emerald-ink underline underline-offset-4 hover:text-forest"
        >
          {t("home.github")}
        </a>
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
