import type { Transition, Variants } from "motion/react";

/** PRD §8.4 */
export const CARD_SPRING: Transition = { type: "spring", stiffness: 260, damping: 24 };
export const SCREEN: Transition = { duration: 0.3, ease: [0.16, 1, 0.3, 1] };
/** Screens leave quickly and arrive gently. Each block that fades spreads this. */
export const screenExit = {
  opacity: 0,
  y: -16,
  transition: { duration: 0.18, ease: "easeIn" as const },
};
export const screenFade = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: screenExit,
  transition: SCREEN,
};

export const stagger: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.08 } },
};
export const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: { opacity: 1, y: 0, transition: CARD_SPRING },
};
