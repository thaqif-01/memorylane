import { Camera, Images, Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { EVENT_COPY } from "@/lib/event-design";
import { BrandBar, dateParts, pageHeight, splitNames, type InvitationProps } from "./shared";

// BOTANICAL: a botanical stationery suite. The page is laid paper; the
// invitation is a double-ruled card with an arched photo window, framed by two
// hand-composed floral sprays. Type is Cormorant Garamond with a script line.
// Palette roles: --ev-c3 foliage, --ev-c2 blooms, --ev-c5 berries and centres.

// --- Artwork ------------------------------------------------------------------

const C = {
  leaf: "var(--ev-c3)",
  leafDeep: "color-mix(in oklab, var(--ev-c3) 72%, var(--ev-c5))",
  stem: "color-mix(in oklab, var(--ev-c3) 80%, var(--ev-c5))",
  bloom: "var(--ev-c2)",
  bloomDeep: "color-mix(in oklab, var(--ev-c2) 62%, var(--ev-c5))",
  bloomLight: "color-mix(in oklab, var(--ev-c2) 55%, #ffffff)",
  berry: "var(--ev-c5)",
};
const fill = (color: string, opacity = 1): CSSProperties => ({ fill: color, opacity });
const stroke = (color: string, width = 1, opacity = 1): CSSProperties => ({ fill: "none", stroke: color, strokeWidth: width, opacity, strokeLinecap: "round" });

/** A lanceolate leaf with a midrib, pointing along `angle` (0 = up). */
function Leaf({ x, y, angle, length, width, tone = C.leaf, opacity = 0.92 }: { x: number; y: number; angle: number; length: number; width: number; tone?: string; opacity?: number }) {
  const l = length;
  const w = width / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M0 0 C ${w * 1.9} ${-l * 0.32} ${w * 1.2} ${-l * 0.78} 0 ${-l} C ${-w * 1.2} ${-l * 0.78} ${-w * 1.9} ${-l * 0.32} 0 0 Z`} style={fill(tone, opacity)} />
      <path d={`M0 ${-l * 0.06} Q ${w * 0.25} ${-l * 0.5} 0 ${-l * 0.92}`} style={stroke(C.leafDeep, 0.6, 0.55)} />
    </g>
  );
}

/** A garden rose seen from above: layered petals around a spiralled heart. */
function Rose({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={0} cy={-r * 0.46} rx={r * 0.58} ry={r * 0.5} transform={`rotate(${a})`} style={{ ...fill(C.bloom), stroke: C.bloomDeep, strokeWidth: 0.6, strokeOpacity: 0.45 }} />
      ))}
      {[36, 108, 180, 252, 324].map((a) => (
        <ellipse key={a} cx={0} cy={-r * 0.28} rx={r * 0.42} ry={r * 0.34} transform={`rotate(${a})`} style={{ ...fill(C.bloomLight), stroke: C.bloomDeep, strokeWidth: 0.5, strokeOpacity: 0.4 }} />
      ))}
      <path
        d={`M${-r * 0.22} ${r * 0.04} a ${r * 0.24} ${r * 0.22} 0 1 1 ${r * 0.4} ${r * 0.08} a ${r * 0.16} ${r * 0.14} 0 1 1 ${-r * 0.26} ${-r * 0.1} a ${r * 0.08} ${r * 0.08} 0 1 1 ${r * 0.12} ${r * 0.04}`}
        style={stroke(C.bloomDeep, 0.9, 0.8)}
      />
    </g>
  );
}

/** A small five-petal blossom. */
function Blossom({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={0} cy={-r * 0.56} r={r * 0.5} transform={`rotate(${a})`} style={{ ...fill(C.bloomLight), stroke: C.bloom, strokeWidth: 0.6 }} />
      ))}
      <circle r={r * 0.26} style={fill(C.berry, 0.85)} />
    </g>
  );
}

function Berries({ points, r = 2.4 }: { points: [number, number][]; r?: number }) {
  return (
    <g>
      {points.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={r * (i % 2 ? 0.85 : 1)} style={fill(C.berry, 0.72)} />
      ))}
    </g>
  );
}

/**
 * A floral spray growing from the bottom-left corner of its box towards the
 * top-right: three stems, alternating foliage, two roses, blossoms, berries
 * and a fine tendril. Mirror or rotate it to dress any corner.
 */
export function FloralSpray({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 260 220" aria-hidden className={`pointer-events-none select-none ${className}`} style={style}>
      {/* stems */}
      <path d="M10 215 C 60 170 110 132 202 94" style={stroke(C.stem, 1.5)} />
      <path d="M10 215 C 30 150 58 100 96 42" style={stroke(C.stem, 1.3)} />
      <path d="M10 215 C 80 202 150 196 242 176" style={stroke(C.stem, 1.2)} />
      <path d="M150 116 C 160 96 172 82 192 66" style={stroke(C.stem, 0.8)} />
      <path d="M52 108 C 44 86 46 70 58 56" style={stroke(C.stem, 0.7)} />
      <path d="M96 42 C 104 30 116 26 124 32 C 128 36 124 42 118 40" style={stroke(C.stem, 0.6, 0.8)} />
      {/* back layer: broad, deeper foliage gathered behind the roses */}
      {(
        [
          [70, 172, -18, 54, 20],
          [86, 160, 62, 56, 21],
          [112, 150, 8, 50, 19],
          [126, 140, 96, 52, 19],
          [52, 186, 110, 46, 17],
          [96, 176, 140, 44, 16],
          [150, 128, 40, 42, 15],
        ] as const
      ).map(([x, y, a, l, w], i) => (
        <Leaf key={`b${i}`} x={x} y={y} angle={a} length={l} width={w} tone={C.leafDeep} opacity={0.62} />
      ))}
      {/* front foliage along the stems */}
      {(
        [
          [42, 185, 18, 40, 15],
          [52, 177, 112, 38, 14],
          [140, 122, 42, 40, 15],
          [160, 113, 128, 34, 13],
          [182, 104, 55, 30, 11],
          [22, 180, -28, 36, 14],
          [34, 150, 40, 38, 14],
          [44, 130, -40, 36, 13],
          [62, 98, 44, 32, 12],
          [76, 74, -30, 30, 11],
          [62, 205, 72, 36, 14],
          [104, 199, 118, 38, 14],
          [146, 194, 66, 34, 13],
          [186, 187, 120, 30, 11],
          [220, 180, 74, 26, 10],
        ] as const
      ).map(([x, y, a, l, w], i) => (
        <Leaf key={i} x={x} y={y} angle={a} length={l} width={w} tone={i % 3 === 1 ? C.leafDeep : C.leaf} opacity={i % 4 === 0 ? 0.82 : 0.95} />
      ))}
      {/* eucalyptus coins on the side stem */}
      {(
        [
          [48, 96],
          [46, 82],
          [50, 68],
        ] as const
      ).map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={6} ry={5} style={fill(C.leaf, 0.55)} />
      ))}
      {/* flowers */}
      <Rose x={98} y={150} r={27} />
      <Rose x={146} y={124} r={19} />
      <Rose x={58} y={176} r={16} />
      <Blossom x={124} y={168} r={8} />
      <Blossom x={78} y={124} r={7} />
      <Blossom x={96} y={40} r={9} />
      <Blossom x={204} y={92} r={8} />
      <Blossom x={244} y={174} r={7} />
      <Blossom x={150} y={186} r={6} />
      <Berries points={[[172, 84], [180, 76], [188, 70], [194, 64], [166, 92]]} />
      <Berries points={[[122, 30], [128, 34]]} r={2} />
    </svg>
  );
}

/** A short horizontal sprig with a blossom at its centre, for dividers. */
export function SprigDivider({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 28" aria-hidden className={`pointer-events-none ${className}`}>
      <path d="M8 14 H 66 M94 14 H 152" style={stroke(C.stem, 0.9, 0.8)} />
      {[22, 40, 58].map((x, i) => (
        <Leaf key={`l${x}`} x={x} y={14} angle={i % 2 ? 128 : 52} length={11} width={5} />
      ))}
      {[102, 120, 138].map((x, i) => (
        <Leaf key={`r${x}`} x={x} y={14} angle={i % 2 ? -52 : -128} length={11} width={5} />
      ))}
      <Blossom x={80} y={14} r={7} />
    </svg>
  );
}

// --- Invitation -----------------------------------------------------------------

export function BotanicalInvitation({ category, content, uploadHref, albumHref, submissionsOpen = true, badge = "Demo event", children, topBar, frame }: InvitationProps) {
  const copy = EVENT_COPY[category];
  const headline = copy.headline === "hosts" ? content.hosts : content.name;
  const names = splitNames(headline);
  const date = dateParts(content.date);
  const button = "inline-flex h-12 items-center justify-center gap-2 px-6 text-[0.8rem] font-semibold uppercase tracking-[0.16em] transition-colors";

  return (
    <div className={`ev-paper relative flex flex-col overflow-x-clip text-ink ${pageHeight(frame)}`}>
      {topBar}
      <div className="relative flex-1">
        <BrandBar badge={badge} frame={frame} />
        <main className="px-4 pb-14 pt-[4.5rem] @xl:px-8 @xl:pt-24">
          <section
            aria-labelledby="event-title"
            className="relative mx-auto max-w-[31rem] bg-cream px-7 pb-12 pt-12 text-center shadow-[0_1px_1px_rgb(0_0_0/0.04),0_22px_44px_-28px_rgb(0_0_0/0.4)] @xl:max-w-[34rem] @xl:px-14"
          >
            {/* Double-ruled stationery border */}
            <div aria-hidden className="pointer-events-none absolute inset-[10px] border" style={{ borderColor: "color-mix(in oklab, var(--ev-c2) 85%, transparent)" }} />
            <div aria-hidden className="pointer-events-none absolute inset-[15px] border" style={{ borderColor: "color-mix(in oklab, var(--ev-c2) 45%, transparent)" }} />

            {/* Arched photo window with two sprays */}
            <div className="relative mx-auto w-[74%] max-w-[16.5rem]">
              <div aria-hidden className="absolute -inset-[9px] rounded-t-full border" style={{ borderColor: "color-mix(in oklab, var(--ev-c3) 70%, transparent)" }} />
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-paper">
                <Image
                  src={content.cover.src}
                  alt={content.cover.alt}
                  fill
                  loading={frame ? "lazy" : "eager"}
                  fetchPriority={frame ? undefined : "high"}
                  sizes={frame ? "260px" : "(min-width: 640px) 18rem, 74vw"}
                  className="object-cover"
                />
              </div>
              <FloralSpray className="absolute -bottom-[16%] -left-[42%] w-[92%]" />
              <FloralSpray className="absolute -right-[34%] -top-[9%] w-[68%]" style={{ transform: "rotate(180deg)" }} />
            </div>

            <p className="relative mt-12 font-calligraphy text-[2.15rem] leading-none text-rosewood">{copy.invitationLabel}</p>
            <h1 id="event-title" className="relative mt-3 text-burgundy">
              {names ? (
                <>
                  <span className="block text-[3rem] leading-[0.95] @xl:text-[3.6rem]">{names[0]}</span>
                  <span className="block py-1 font-calligraphy text-[2.2rem] font-normal leading-none text-rosewood">and</span>
                  <span className="block text-[3rem] leading-[0.95] @xl:text-[3.6rem]">{names[1]}</span>
                </>
              ) : (
                <span className="block text-[2.6rem] leading-[1.02] @xl:text-[3.2rem]">{headline}</span>
              )}
            </h1>

            <SprigDivider className="relative mx-auto mt-6 w-32" />

            <p className="relative mt-5 grid grid-cols-[1fr_auto_1fr] items-center text-burgundy" aria-label={`${date.weekday} ${date.day} ${date.month} ${date.year}`}>
              <span aria-hidden className="border-y py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.24em]" style={{ borderColor: "color-mix(in oklab, var(--ev-c2) 80%, transparent)" }}>
                {date.weekday}
              </span>
              <span aria-hidden className="font-display px-4 text-[2.7rem] leading-none">
                {date.day}
              </span>
              <span aria-hidden className="border-y py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.24em]" style={{ borderColor: "color-mix(in oklab, var(--ev-c2) 80%, transparent)" }}>
                {date.month} {date.year}
              </span>
            </p>
            <p className="font-display relative mt-4 text-[1.2rem] italic text-ink">{content.venue}</p>
            {content.welcomeMessage && <p className="font-display relative mx-auto mt-6 max-w-sm text-[1.3rem] italic leading-snug text-muted">{content.welcomeMessage}</p>}

            <div className="relative mt-9 grid gap-2.5">
              {submissionsOpen ? (
                <Link href={uploadHref} className={`${button} rounded-sm bg-burgundy text-[var(--ev-on-heading)] hover:bg-wine`}>
                  <Camera className="size-4" strokeWidth={1.75} aria-hidden /> Share a memory
                </Link>
              ) : (
                <span aria-disabled="true" className={`${button} cursor-not-allowed rounded-sm bg-burgundy/50 text-[var(--ev-on-heading)]`}>
                  <Lock className="size-4" aria-hidden /> Submissions closed
                </span>
              )}
              <Link href={albumHref} className={`${button} rounded-sm border border-burgundy/40 text-burgundy hover:bg-petal`}>
                <Images className="size-4" strokeWidth={1.75} aria-hidden /> View the album
              </Link>
            </div>
            {!submissionsOpen && <p className="relative mt-4 text-sm text-muted">The hosts have closed new submissions. You can still browse the album.</p>}
          </section>
          {children}
        </main>
      </div>
      <footer className="font-display px-5 pb-7 text-center text-[1.05rem] italic text-muted">A demo event created with Evermory</footer>
    </div>
  );
}

// --- Upload page and gallery header ----------------------------------------------------

export function BotanicalHeader({ eyebrow, title, meta, children }: { eyebrow: string; title: string; meta?: string; children?: ReactNode }) {
  return (
    <header className="relative mx-auto max-w-2xl px-2 text-center">
      <FloralSpray className="absolute -left-48 -top-4 hidden w-60 @5xl:block" style={{ transform: "scaleY(-1)" }} />
      <FloralSpray className="absolute -right-48 -top-4 hidden w-60 @5xl:block" style={{ transform: "scale(-1, -1)" }} />
      <SprigDivider className="mx-auto w-28" />
      <p className="mt-4 font-calligraphy text-[1.9rem] leading-none text-rosewood">{eyebrow}</p>
      <h1 className="mt-2 text-[2.6rem] leading-[1.05] text-burgundy @xl:text-[3.4rem]">{title}</h1>
      {meta && <p className="mt-3 text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-muted">{meta}</p>}
      {children}
    </header>
  );
}

/** A photo mounted on a cream mat with a hairline inner border, caption in italic. */
export const botanicalPrint = {
  card: "bg-card p-3 shadow-[0_1px_1px_rgb(0_0_0/0.04),0_14px_30px_-22px_rgb(0_0_0/0.35)]",
  frame: "ring-1 ring-inset ring-[color-mix(in_oklab,var(--ev-c2)_60%,transparent)]",
  caption: "font-display text-[1.2rem] italic leading-snug text-burgundy",
  name: "text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted",
};
