const blob = (color: string) => ({
  // A radial gradient looks like a blurred disc without the cost of filter: blur()
  background: `radial-gradient(closest-side, ${color}, transparent)`,
});

export function AnimatedBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="blob -top-48 -left-56" style={blob("var(--color-emerald)")} />
      <div className="blob top-1/4 -right-64" style={blob("var(--color-sky)")} />
      <div className="blob -bottom-64 left-[10%]" style={blob("var(--color-violet)")} />
    </div>
  );
}
