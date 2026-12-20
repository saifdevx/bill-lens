export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path
        d="M2 20C7 10 13 5.500 20 5.500S33 10 38 20C33 30 27 34.500 20 34.500S7 30 2 20Z"
        fill="var(--color-forest)"
      />
      <circle cx="20" cy="20" r="10.500" fill="var(--color-emerald)" />
      <path d="M21.800 11.500 14.500 21.500h4.700l-1 7 7.300-10h-4.700z" fill="var(--color-amber)" />
    </svg>
  );
}
