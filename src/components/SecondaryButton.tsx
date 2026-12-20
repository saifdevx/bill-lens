import { motion } from "motion/react";
import type { ReactNode } from "react";

export function SecondaryButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      className="flex min-h-13 w-full items-center justify-center gap-2 rounded-button border-2 border-forest/80 bg-white/60 px-5 font-bold text-forest hover:bg-white"
    >
      {children}
    </motion.button>
  );
}
