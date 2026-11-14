import type { ReactNode } from "react";

/** Phone screen size the previews are laid out at, in CSS pixels. */
export const SCREEN = { width: 390, height: 844 } as const;

/**
 * A real page, rendered at phone size and scaled down into a phone frame.
 * The content is a live rendering (so palettes switch instantly) but inert:
 * not focusable, not clickable and hidden from assistive technology, with
 * `label` describing it instead.
 */
export function LivePhone({
  width,
  label,
  children,
  className = "",
  scroll = 0,
}: {
  /** Displayed screen width in pixels. */
  width: number;
  label: string;
  children: ReactNode;
  className?: string;
  /** How far down the page to show, in phone pixels. */
  scroll?: number;
}) {
  const scale = width / SCREEN.width;
  return (
    <figure className={`shrink-0 ${className}`}>
      <div
        className="rounded-[2.4rem] bg-[#1c1416] p-[7px] shadow-[0_2px_4px_rgb(0_0_0/0.18),0_30px_60px_-30px_rgb(43_3_12/0.55)]"
        style={{ width: width + 14 }}
      >
        <div className="relative overflow-hidden rounded-[2rem] bg-white" style={{ width, height: SCREEN.height * scale }}>
          <div
            inert
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 overflow-hidden"
            style={{ width: SCREEN.width, height: SCREEN.height, transform: `scale(${scale})`, transformOrigin: "top left" }}
          >
            <div style={{ transform: scroll ? `translateY(-${scroll}px)` : undefined }}>{children}</div>
          </div>
          <span aria-hidden className="absolute left-1/2 top-2 z-10 h-[18px] w-[30%] -translate-x-1/2 rounded-full bg-[#1c1416]" />
        </div>
      </div>
      <figcaption className="sr-only">{label}</figcaption>
    </figure>
  );
}
