import { EvermoryEmblem } from "@/components/layout/logo";
import type { ThemeOrnament } from "@/lib/themes";

// A small flourish above the event title that gives each theme its character.
export function ThemeOrnamentMark({ type, className = "" }: { type: ThemeOrnament; className?: string }) {
  if (type === "emblem") {
    return (
      <div className={`flex items-center justify-center gap-3 text-wine ${className}`} aria-hidden>
        <span className="h-px w-12 bg-current opacity-40" />
        <EvermoryEmblem className="size-7" />
        <span className="h-px w-12 bg-current opacity-40" />
      </div>
    );
  }
  if (type === "rule") {
    return (
      <div className={`flex items-center justify-center gap-3 text-[#D8C2A0] ${className}`} aria-hidden>
        <span className="h-px w-16 bg-current opacity-60" />
        <span className="size-2 rotate-45 border border-current" />
        <span className="h-px w-16 bg-current opacity-60" />
      </div>
    );
  }
  if (type === "confetti") {
    // Soft celebratory tones only: blush, peach, butter and the brand wine.
    const pieces = [
      ["bg-[#efb7ae]", "rounded-full size-2.5"],
      ["bg-wine", "rotate-12 size-2 rounded-[2px]"],
      ["bg-[#f3cf9e]", "rounded-full size-2"],
      ["bg-[#e8a3a0]", "-rotate-12 h-1.5 w-4 rounded-full"],
      ["bg-[#f3cf9e]", "rotate-45 size-2 rounded-[2px]"],
      ["bg-wine", "rounded-full size-1.5"],
      ["bg-[#efb7ae]", "rotate-[30deg] h-1.5 w-3.5 rounded-full"],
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
    <div className={`flex items-center justify-center gap-2 text-wine ${className}`} aria-hidden>
      <span className="h-px w-10 bg-current opacity-30" />
      <span className="size-1.5 rounded-full bg-current" />
      <span className="h-px w-10 bg-current opacity-30" />
    </div>
  );
}
