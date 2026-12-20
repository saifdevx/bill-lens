import type { Transition, Variants } from "motion/react";

/** PRD §8.4 */
export const CARD_SPRING: Transition = { type: "spring", stiffness: 260, damping: 24 };
export const SCREEN: Transition = { duration: 0.3, ease: "easeOut" };

export const stagger: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.08 } },
};
export const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: { opacity: 1, y: 0, transition: CARD_SPRING },
};
