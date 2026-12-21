import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import type { StringKey } from "../i18n/strings";
import { useLanguage } from "../i18n/LanguageContext";
import { SCREEN } from "../lib/motion";

/** Where the lens stops on sample-bill.svg, as fractions of its width and height */
const STOPS: { key: StringKey; x: number; y: number }[] = [
  { key: "lens.units", x: 0.72, y: 201 / 880 },
  { key: "lens.fpa", x: 0.2, y: 359 / 880 },
  { key: "lens.gst", x: 0.15, y: 487 / 880 },
];
const STOP_MS = 3000;
/** Moving content must not run forever (WCAG 2.2.2): two rounds, then it rests on the first stop */
const ROUNDS = 2;
/** Lens diameter and magnified bill width, both relative to the bill's width */
const LENS = 0.72;
const ZOOM = 2.3;
const GLIDE = { duration: 0.9, ease: [0.6, 0, 0.2, 1] as const };

/** The lens waits for the bill to settle, and is gone before the bill leaves */
const LENS_IN = { duration: 0.25, delay: 0.25 };
const LENS_OUT = { duration: 0.18 };

const pct = (n: number) => `${(n * 100).toFixed(2)}%`;

/**
 * A working magnifier. The lens moves one way and the enlarged bill inside it moves the other,
 * so the glass always shows the spot underneath. Percentages keep it exact at any size.
 */
interface Props {
  imageUrl: string;
  /** False when the bill is travelling back from Analyzing and must stay visible */
  fadeIn: boolean;
}

export function LensBill({ imageUrl, fadeIn }: Props) {
  const { t } = useLanguage();
  return (
    <motion.div
      initial={fadeIn ? { opacity: 0, y: 16 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={SCREEN}
      role="img"
      aria-label={t("home.billAlt")}
      dir="ltr"
      className="relative mx-auto w-49 lg:w-80"
    >
      <motion.img
        layoutId="bill"
        // Only a screen change may move it, not the flip to right-to-left
        layoutDependency="home"
        src={imageUrl}
        alt=""
        width={600}
        height={880}
        fetchPriority="high"
        style={{ rotate: -3 }}
        className="block rounded-[13px] h-auto w-full shadow-[0_24px_48px_-20px_rgba(1,65,28,0.45)]"
      />
      <Lens imageUrl={imageUrl} />
    </motion.div>
  );
}

/**
 * Its own component, so moving the lens never re-renders the bill above: that one has a
 * layoutId, and Motion measures the page each time it renders.
 */
function Lens({ imageUrl }: { imageUrl: string }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const stop = STOPS[index] ?? STOPS[0]!;

  useEffect(() => {
    if (reduced) return;
    let moves = 0;
    const id = setInterval(() => {
      moves += 1;
      setIndex(moves % STOPS.length);
      if (moves >= ROUNDS * STOPS.length) clearInterval(id);
    }, STOP_MS);
    return () => clearInterval(id);
  }, [reduced]);

  const lens = { x: pct(stop.x / LENS - 0.5), y: pct((stop.y * 880) / 600 / LENS - 0.5) };
  const inner = { x: pct(-stop.x), y: pct(-stop.y) };

  return (
    <>
      <motion.div
        className="absolute inset-0"
        style={{ rotate: -3 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: LENS_IN }}
        exit={{ opacity: 0, transition: LENS_OUT }}
      >
        <motion.div
          className="absolute top-0 left-0 aspect-square"
          style={{ width: pct(LENS) }}
          initial={false}
          animate={lens}
          transition={GLIDE}
        >
          <div className="absolute top-[81%] left-[81%] h-[13%] w-[46%] origin-left rotate-45 rounded-full bg-forest shadow-lg" />
          <div className="absolute inset-0 overflow-hidden rounded-full bg-white shadow-[0_14px_30px_-8px_rgba(1,65,28,0.5)]">
            <motion.img
              src={imageUrl}
              alt=""
              className="absolute top-1/2 left-1/2 h-auto max-w-none"
              style={{ width: pct(ZOOM / LENS) }}
              initial={false}
              animate={inner}
              transition={GLIDE}
            />
          </div>
          <div className="absolute inset-0 rounded-full border-[6px] border-forest shadow-[inset_0_0_0_2px_var(--color-emerald),inset_0_10px_18px_rgba(59,164,255,0.22)]" />
        </motion.div>
      </motion.div>
      <Caption key="caption" textKey={stop.key} />
    </>
  );
}

function Caption({ textKey }: { textKey: StringKey }) {
  const { t } = useLanguage();
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: LENS_IN }}
      exit={{ opacity: 0, transition: LENS_OUT }}
      className="absolute bottom-[3%] left-1/2 flex w-72 -translate-x-1/2 justify-center lg:w-96"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={textKey}
          dir="auto"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="rounded-2xl bg-forest px-4 py-2.5 text-center text-base font-semibold text-white shadow-lg"
        >
          {t(textKey)}
        </motion.p>
      </AnimatePresence>
    </motion.div>
  );
}
