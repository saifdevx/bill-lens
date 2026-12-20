import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Sweeps `children` into view clockwise from 12 o'clock using transforms only.
 * Each half is a fixed window with a half-disc window rotating inside it; the artwork is
 * counter-rotated so it stays still. Once finished, the plain artwork takes over.
 */
export function DonutReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const [finished, setFinished] = useState(false);
  const angle = useMotionValue(0);

  useEffect(() => {
    if (!inView || reduced) return;
    const controls = animate(angle, 360, {
      duration: 0.9,
      ease: [0.45, 0, 0.2, 1],
      onComplete: () => setFinished(true),
    });
    return () => controls.stop();
  }, [angle, inView, reduced]);

  const right = useTransform(angle, (a) => Math.min(a, 180) - 180);
  const rightBack = useTransform(right, (a) => -a);
  const left = useTransform(angle, (a) => Math.max(a, 180) - 360);
  const leftBack = useTransform(left, (a) => -a);

  return (
    <div ref={ref} className="absolute inset-0">
      {finished || reduced ? (
        children
      ) : (
        <>
          <div className="absolute inset-y-0 right-0 left-1/2 overflow-hidden">
            <motion.div style={{ rotate: right }} className="absolute inset-y-0 right-0 w-[200%]">
              <div className="absolute inset-y-0 right-0 left-1/2 overflow-hidden">
                <motion.div style={{ rotate: rightBack }} className="absolute inset-y-0 right-0 w-[200%]">
                  {children}
                </motion.div>
              </div>
            </motion.div>
          </div>
          <div className="absolute inset-y-0 right-1/2 left-0 overflow-hidden">
            <motion.div style={{ rotate: left }} className="absolute inset-y-0 left-0 w-[200%]">
              <div className="absolute inset-y-0 right-1/2 left-0 overflow-hidden">
                <motion.div style={{ rotate: leftBack }} className="absolute inset-y-0 left-0 w-[200%]">
                  {children}
                </motion.div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}
