// Small heritage ornaments shared across the site. Hairline weights in
// currentColor, so they sit quietly in champagne on ivory or on burgundy.

/** A hairline rule with a lily-leaf knot in the middle: a section divider. */
export function Flourish({ className = "w-40 text-champagne" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 16" className={className} fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden>
      <path d="M2 8h58M100 8h58" strokeWidth={0.8} />
      <path d="M62 8c6-6 12-6 18 0-6 6-12 6-18 0ZM98 8c-6-6-12-6-18 0 6 6 12 6 18 0Z" strokeWidth={0.9} />
      <circle cx="80" cy="8" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Eyebrow label above section headings: tracked capitals with a short rule. */
export function Eyebrow({ children, tone = "dark", className = "" }: { children: React.ReactNode; tone?: "dark" | "light"; className?: string }) {
  return (
    <p
      className={`flex items-center gap-3 text-[0.78rem] font-semibold uppercase tracking-[0.32em] ${
        tone === "light" ? "text-champagne" : "text-rosewood"
      } ${className}`}
    >
      <span aria-hidden className="h-px w-8 bg-current opacity-70" />
      {children}
    </p>
  );
}
