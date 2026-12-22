import type { ReactNode } from "react";

export function SecondaryButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-13 w-full items-center justify-center gap-2 rounded-button border-2 border-forest/80 bg-surface/60 px-5 font-bold text-forest hover:bg-surface"
    >
      {children}
    </button>
  );
}
