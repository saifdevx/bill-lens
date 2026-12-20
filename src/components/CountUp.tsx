import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

interface Props {
  value: number;
  format: (n: number) => string;
  className?: string;
}

/** Writes straight to the DOM, so counting never re-renders React. Screen readers get the final value. */
export function CountUp({ value, format, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduced) {
      node.textContent = format(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => {
        node.textContent = format(Math.round(n));
      },
    });
    return () => controls.stop();
  }, [value, format, reduced]);

  return (
    <span className={className}>
      <span ref={ref} aria-hidden />
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
