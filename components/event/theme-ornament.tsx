import type { ThemeOrnament } from "@/lib/themes";

// Small decorative flourish that gives each theme its own character.
export function ThemeOrnamentMark({ type, className = "" }: { type: ThemeOrnament; className?: string }) {
  if (type === "floral") {
    return (
      <svg viewBox="0 0 160 28" fill="none" className={`h-7 w-40 text-champagne ${className}`} aria-hidden>
        <path d="M4 14h62M94 14h62" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        {[18, 34, 50].map((x) => (
          <g key={x} stroke="currentColor" strokeWidth="1">
            <path d={`M${x} 14c3-5 8-6 10-6-1 4-5 7-10 6Z`} />
            <path d={`M${x} 14c3 5 8 6 10 6-1-4-5-7-10-6Z`} />
            <path d={`M${160 - x} 14c-3-5-8-6-10-6 1 4 5 7 10 6Z`} />
            <path d={`M${160 - x} 14c-3 5-8 6-10 6 1-4 5-7 10-6Z`} />
          </g>
        ))}
        <circle cx="80" cy="14" r="5.5" stroke="currentColor" strokeWidth="1" />
        <circle cx="80" cy="14" r="1.8" fill="currentColor" />
      </svg>
    );
  }
  if (type === "rule") {
    return (
      <div className={`flex items-center justify-center gap-3 text-[#C2A56E] ${className}`} aria-hidden>
        <span className="h-px w-16 bg-current opacity-60" />
        <span className="size-2 rotate-45 border border-current" />
        <span className="h-px w-16 bg-current opacity-60" />
      </div>
    );
  }
  if (type === "confetti") {
    const pieces = [
      ["bg-[#FFD166]", "rounded-full size-2.5"],
      ["bg-[#E5574F]", "rotate-12 size-2.5 rounded-[2px]"],
      ["bg-[#5BC0BE]", "rounded-full size-2"],
      ["bg-[#7B61FF]", "-rotate-12 h-1.5 w-4 rounded-full"],
      ["bg-[#FFD166]", "rotate-45 size-2 rounded-[2px]"],
      ["bg-[#E5574F]", "rounded-full size-2"],
      ["bg-[#5BC0BE]", "rotate-[30deg] h-1.5 w-3.5 rounded-full"],
    ];
    return (
      <div className={`flex items-center justify-center gap-2.5 ${className}`} aria-hidden>
        {pieces.map(([color, shape], i) => (
          <span key={i} className={`inline-block ${color} ${shape} ${i % 2 ? "translate-y-1" : "-translate-y-1"}`} />
        ))}
      </div>
    );
  }
  return (
    <div className={`flex items-center justify-center gap-2 text-sage-deep ${className}`} aria-hidden>
      <span className="h-px w-10 bg-current opacity-40" />
      <span className="size-1.5 rounded-full bg-current" />
      <span className="h-px w-10 bg-current opacity-40" />
    </div>
  );
}
