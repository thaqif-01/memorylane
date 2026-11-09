import Link from "next/link";
import { Monogram } from "@/components/brand/monogram";
import { WORDMARK } from "@/lib/brand-artwork";

// Evermory logo system. All marks use currentColor:
//   dark version  -> text-burgundy on ivory/cream
//   light version -> text-ivory on burgundy/wine
//
// - Wordmark: "EVERMORY" in spaced Didone capitals (outlined SVG). Sized by
//   font-size like text, so `text-2xl` makes it bigger.
// - EvermoryEmblem: the EM floral monogram (see components/brand/monogram.tsx).
// - Logo: the secondary horizontal lockup (mark + wordmark) for navigation,
//   footer and dashboard. variant="compact" drops the mark.
// - PrimaryLogo: the stacked primary lockup (monogram over wordmark).

export function Wordmark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox={`-2 -2 ${WORDMARK.width + 4} ${WORDMARK.height + 4}`}
      className={`inline-block h-[0.72em] w-auto shrink-0 ${className}`}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d={WORDMARK.d} />
    </svg>
  );
}

export function EvermoryEmblem({ className = "size-8", variant = "mark" }: { className?: string; variant?: "full" | "mark" }) {
  return <Monogram variant={variant} className={className} />;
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
      className={`inline-flex items-center gap-3 ${tone === "light" ? "text-ivory" : "text-burgundy"} ${className}`}
      aria-label="Evermory home"
    >
      {variant === "full" && <Monogram className="h-11 w-[3.3rem] sm:h-12 sm:w-[3.6rem]" />}
      <span aria-hidden className={`h-6 w-px ${tone === "light" ? "bg-ivory/30" : "bg-champagne"} ${variant === "full" ? "" : "hidden"}`} />
      <Wordmark className="text-[1.45rem]" />
    </Link>
  );
}

export function PrimaryLogo({ tone = "dark", className = "", tagline = true }: { tone?: "dark" | "light"; className?: string; tagline?: boolean }) {
  return (
    <div className={`inline-flex flex-col items-center ${tone === "light" ? "text-ivory" : "text-burgundy"} ${className}`}>
      <Monogram className="h-28 w-[8.4rem] sm:h-32 sm:w-[9.6rem]" />
      <Wordmark className="mt-3 text-[2rem] sm:text-[2.4rem]" title="Evermory" />
      {tagline && (
        <p
          className={`mt-3 flex items-center gap-3 text-[0.62rem] font-medium uppercase tracking-[0.42em] ${
            tone === "light" ? "text-ivory/85" : "text-rosewood"
          }`}
        >
          <span aria-hidden className="h-px w-6 bg-current opacity-60" />
          Digital guestbook
          <span aria-hidden className="h-px w-6 bg-current opacity-60" />
        </p>
      )}
    </div>
  );
}
