import type { CSSProperties } from "react";
import { FLORAL_PIECES, type FloralPiece } from "@/lib/event-design";

// Botanical artwork.
//
// FloralArt: the hand-painted watercolor arrangements (roses, hydrangea, wax
// flowers and foliage). Each palette has its own recoloured set, built by
// scripts/build-botanical-florals.mjs and named in lib/event-design.ts. The
// image comes from a CSS variable (--bf-art-cluster ...) set by the theme
// scope, so switching palette swaps the flowers instantly and no component
// needs to know which palette is active.
//
// Small details (Leaf, Wildflower, BotanicalBorder, BotanicalDivider,
// Monogram) are SVG painted with the palette's flora colours (--bf-leaf, ...)
// and finished with the filters in botanical-filters.tsx.

/** One watercolor arrangement in the active palette. Decorative only. */
export function FloralArt({ piece, className = "", style }: { piece: FloralPiece; className?: string; style?: CSSProperties }) {
  const { width, height } = FLORAL_PIECES[piece];
  return (
    <span
      aria-hidden
      className={`pointer-events-none block select-none bg-contain bg-no-repeat ${className}`}
      style={{ aspectRatio: `${width} / ${height}`, backgroundImage: `var(--bf-art-${piece})`, ...style }}
    />
  );
}

const C = {
  bloom: "var(--bf-bloom)",
  bloomLight: "var(--bf-bloom-light)",
  bloomDeep: "var(--bf-bloom-deep)",
  leaf: "var(--bf-leaf)",
  leafLight: "var(--bf-leaf-light)",
  leafDeep: "var(--bf-leaf-deep)",
  berry: "var(--bf-berry)",
  line: "var(--bf-line)",
};
const wash = (color: string, opacity: number): CSSProperties => ({ fill: color, opacity });
/** A wash with a fine darker edge, as pigment gathers where a petal dries. */
const petalWash = (color: string, opacity: number, edge: number): CSSProperties => ({
  fill: color,
  fillOpacity: opacity,
  stroke: C.bloomDeep,
  strokeWidth: edge,
  strokeOpacity: 0.24,
});
const ink = (color: string, width: number, opacity = 1): CSSProperties => ({ fill: "none", stroke: color, strokeWidth: width, opacity, strokeLinecap: "round" });

/** Natural irregularity: petal lengths and angles vary, deterministically. */
const JITTER = [1, 0.88, 0.97, 0.84, 1.02, 0.9, 0.95, 0.86, 0.99, 0.92, 0.87, 0.96];
const TURN = [0, 7, -5, 4, -8, 3, -4, 6, -3, 5, -6, 2];

/** A broad petal with a softly rounded tip, base at the origin, pointing up. */
function petal(length: number, width: number) {
  const l = length;
  const w = width / 2;
  return `M0 0 C ${-w} ${-l * 0.15} ${-w * 1.15} ${-l * 0.78} ${-w * 0.45} ${-l * 0.97} Q 0 ${-l * 1.06} ${w * 0.45} ${-l * 0.97} C ${w * 1.15} ${-l * 0.78} ${w} ${-l * 0.15} 0 0 Z`;
}

function Ring({
  count,
  length,
  width,
  offset = 0,
  color,
  opacity,
  seed = 0,
  edge = 0,
}: {
  count: number;
  length: number;
  width: number;
  offset?: number;
  color: string;
  opacity: number;
  seed?: number;
  edge?: number;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const k = (i + seed) % JITTER.length;
        return (
          <path
            key={i}
            d={petal(length * JITTER[k], width)}
            transform={`rotate(${offset + (360 / count) * i + TURN[k]})`}
            style={edge ? petalWash(color, opacity, edge) : wash(color, opacity)}
          />
        );
      })}
    </>
  );
}

// --- Flowers ---------------------------------------------------------------------

/** A small five-petalled wildflower. */
export function Wildflower({ x, y, r, rotate = 0 }: { x: number; y: number; r: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <g filter="url(#bf-wash)">
        <Ring count={5} length={r} width={r * 0.95} color={C.bloomLight} opacity={0.95} edge={r * 0.05} />
        <Ring count={5} length={r * 0.55} width={r * 0.6} offset={36} color={C.bloom} opacity={0.45} />
      </g>
      <circle r={r * 0.22} style={wash(C.berry, 0.7)} />
    </g>
  );
}

// --- Foliage -----------------------------------------------------------------------

/** An ovate garden leaf with a midrib and veins, pointing along `angle` (0 = up). */
export function Leaf({ x, y, angle, length, width, tone = C.leaf, opacity = 0.92 }: { x: number; y: number; angle: number; length: number; width: number; tone?: string; opacity?: number }) {
  const l = length;
  const w = width / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M0 0 C ${w * 1.6} ${-l * 0.2} ${w * 1.3} ${-l * 0.75} 0 ${-l} C ${-w * 1.3} ${-l * 0.75} ${-w * 1.6} ${-l * 0.2} 0 0 Z`} style={wash(tone, opacity)} />
      {/* the far half a touch deeper, as light falls across the leaf */}
      <path d={`M0 0 C ${w * 1.6} ${-l * 0.2} ${w * 1.3} ${-l * 0.75} 0 ${-l} Z`} style={wash(C.leafDeep, 0.22)} />
      <path d={`M0 ${-l * 0.04} Q ${w * 0.18} ${-l * 0.5} 0 ${-l * 0.94}`} style={ink(C.leafDeep, Math.max(0.6, l * 0.022), 0.5)} />
      {[0.3, 0.5, 0.7].map((t) => (
        <path key={t} d={`M0 ${-l * t} q ${w * 0.6} ${-l * 0.06} ${w * 0.9} ${-l * 0.14} M0 ${-l * t} q ${-w * 0.6} ${-l * 0.06} ${-w * 0.9} ${-l * 0.14}`} style={ink(C.leafDeep, Math.max(0.45, l * 0.013), 0.32)} />
      ))}
    </g>
  );
}

// --- Border, divider, monogram ----------------------------------------------------------

/**
 * The stationery border: an outer hairline and an inner finer one, with a
 * small leaf scroll set into the bottom-left corner of the inner frame.
 */
export function BotanicalBorder() {
  return (
    <>
      <div aria-hidden className="pointer-events-none absolute inset-3 border" style={{ borderColor: "color-mix(in oklab, var(--bf-line) 85%, transparent)" }} />
      <div aria-hidden className="pointer-events-none absolute inset-[19px] border" style={{ borderColor: "color-mix(in oklab, var(--bf-line) 45%, transparent)" }} />
      <svg aria-hidden viewBox="0 0 60 60" className="pointer-events-none absolute bottom-[13px] left-[13px] size-14">
        <g filter="url(#bf-line)">
          <path d="M6 54 C 10 40 18 30 32 26" style={ink(C.line, 0.9, 0.9)} />
        </g>
        <g filter="url(#bf-leaf)">
          <Leaf x={14} y={40} angle={30} length={13} width={6} tone={C.leafLight} />
          <Leaf x={22} y={31} angle={70} length={12} width={5} tone={C.leaf} />
          <Leaf x={11} y={47} angle={-20} length={10} width={5} tone={C.leaf} />
        </g>
      </svg>
    </>
  );
}

/** A fine horizontal sprig: two leafy stems meeting at a small bloom. */
export function BotanicalDivider({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 32" aria-hidden focusable="false" className={`pointer-events-none ${className}`}>
      <g filter="url(#bf-line)">
        <path d="M10 17 C 50 13 72 18 88 16 M112 16 C 128 18 150 13 190 17" style={ink(C.line, 0.9, 0.95)} />
      </g>
      <g filter="url(#bf-leaf)">
        {[30, 52, 74].map((x, i) => (
          <Leaf key={`l${x}`} x={x} y={16} angle={i % 2 ? 126 : 54} length={11} width={5} tone={i % 2 ? C.leafLight : C.leaf} />
        ))}
        {[126, 148, 170].map((x, i) => (
          <Leaf key={`r${x}`} x={x} y={16} angle={i % 2 ? -54 : -126} length={11} width={5} tone={i % 2 ? C.leafLight : C.leaf} />
        ))}
      </g>
      <Wildflower x={100} y={16} r={8} />
    </svg>
  );
}

/** Initials in script inside a fine oval, like an engraved monogram. */
export function Monogram({ first, second, className = "" }: { first: string; second: string; className?: string }) {
  return (
    <div aria-hidden className={`relative mx-auto flex h-20 w-[4.6rem] items-center justify-center ${className}`}>
      <svg viewBox="0 0 74 80" className="absolute inset-0 size-full">
        <ellipse cx="37" cy="40" rx="34" ry="37" filter="url(#bf-line)" style={ink(C.line, 0.9, 1)} />
        <ellipse cx="37" cy="40" rx="30.5" ry="33.5" style={ink(C.line, 0.5, 0.6)} />
      </svg>
      <span className="font-calligraphy relative -mt-1 text-[1.9rem] leading-none text-burgundy">
        {first}
        <span className="mx-0.5 text-[1.2rem] text-rosewood">&amp;</span>
        {second}
      </span>
    </div>
  );
}
