import Link from "next/link";

// Evermory brand marks.
//
// - EvermoryEmblem: the standalone E inside an arch. The arch is the brand
//   motif (a venue doorway, a stationery cut-out); the E is drawn as a Didone
//   letter, thick stem and fine arms, to echo Playfair Display.
// - Logo: the main horizontal lockup (emblem + wordmark).
// - Logo variant="compact": the wordmark alone, for tight spaces.
//
// The same geometry is used for the favicon in app/icon.svg.

export function EvermoryEmblem({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden>
      <path d="M8.5 36.5V17.5a11.5 11.5 0 0 1 23 0v19Z" stroke="currentColor" strokeWidth="1.3" />
      <g fill="currentColor">
        <rect x="14.6" y="15" width="2.8" height="15" />
        <rect x="14.6" y="15" width="10.6" height="1.35" />
        <rect x="23.9" y="15" width="1.3" height="3.4" />
        <rect x="14.6" y="21.8" width="7.6" height="1.25" />
        <rect x="21.4" y="20.6" width="0.9" height="3.6" />
        <rect x="14.6" y="28.65" width="11" height="1.35" />
        <rect x="24.3" y="26.4" width="1.3" height="3.6" />
      </g>
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return <span className={`font-serif font-medium leading-none tracking-[0.01em] ${className}`}>Evermory</span>;
}

interface LogoProps {
  href?: string;
  tone?: "dark" | "light";
  variant?: "full" | "compact";
  className?: string;
}

export function Logo({ href = "/", tone = "dark", variant = "full", className = "" }: LogoProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2.5 ${tone === "light" ? "text-cream" : "text-burgundy"} ${className}`}
      aria-label="Evermory home"
    >
      {variant === "full" && <EvermoryEmblem className="size-9" />}
      <Wordmark className="text-[1.6rem]" />
    </Link>
  );
}
