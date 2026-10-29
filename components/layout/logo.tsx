import Link from "next/link";

export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <rect x="3.5" y="3.5" width="25" height="25" rx="7" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 23.5c3.2-1.2 4.6-3.6 5.6-6.2 1.2-3 3-5.6 7.4-6.8"
        stroke="var(--color-champagne)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="22.5" cy="10" r="2" fill="var(--color-champagne)" />
    </svg>
  );
}

export function Logo({ href = "/", tone = "dark" }: { href?: string; tone?: "dark" | "light" }) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2.5 ${tone === "light" ? "text-ivory" : "text-charcoal"}`}
      aria-label="MemoryLane home"
    >
      <LogoMark />
      <span className="font-serif text-[1.55rem] leading-none tracking-tight">
        Memory<span className="italic">Lane</span>
      </span>
    </Link>
  );
}
