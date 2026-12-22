import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  onClick: () => void;
  pulse?: boolean;
}

/** Amber, with deep green text: white on amber fails contrast (PRD §8.1) */
export function PrimaryButton({ children, onClick, pulse = false }: Props) {
  return (
    <div className={pulse ? "cta-pulse" : undefined}>
      <button
        type="button"
        onClick={onClick}
        className="flex min-h-15 w-full items-center justify-center gap-2.5 rounded-button bg-amber px-6 hover:bg-[#ffcb4d] text-lg font-bold text-deep shadow-[0_10px_24px_-10px_rgba(180,120,0,0.65),inset_0_1px_0_rgba(255,255,255,0.6)]"
      >
        {children}
      </button>
    </div>
  );
}
