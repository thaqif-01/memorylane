import { Camera, Images, Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { EVENT_COPY } from "@/lib/event-design";
import { BrandBar, dateParts, pageHeight, type InvitationProps } from "./shared";

// JOYFUL: an artful celebration. Cut-paper shapes in the palette's four
// brights are layered behind a photograph set in a soft organic window, with
// a round date stamp, an arc of confetti over the title and a wavy hem into a
// tinted band. Type is Fraunces with its soft, wonky axes.
// Palette roles: --ev-c2 to --ev-c5 are the four cut-paper colours.

const paper = (n: 2 | 3 | 4 | 5, opacity = 1): CSSProperties => ({ fill: `var(--ev-c${n})`, opacity });

/** Cut-paper collage: a Matisse-like leaf, a sun disc, an arch and a ribbon. */
export function Cutouts({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 390 360" aria-hidden className={`pointer-events-none select-none ${className}`} style={style} preserveAspectRatio="xMidYMid slice">
      {/* sun disc, top left */}
      <circle cx="78" cy="96" r="70" style={paper(2, 0.95)} />
      {/* scalloped arch, right */}
      <path d="M262 360 V 168 a 64 64 0 0 1 128 0 V 360 Z" style={paper(4, 0.9)} />
      {/* cut-paper leaf with three lobes and a stem, left */}
      <path
        d="M40 352 C 44 330 46 316 42 300 C 22 296 6 280 8 262 C 24 266 34 270 40 278 C 30 258 28 236 40 220 C 50 238 54 254 52 272 C 60 252 76 240 96 238 C 92 258 80 274 62 288 C 78 286 94 290 104 302 C 86 310 66 310 50 302 C 52 318 50 334 46 352 Z"
        style={paper(3, 0.95)}
      />
      {/* seaweed frond, top right */}
      <path
        d="M330 24 C 316 52 344 66 326 92 C 312 112 338 126 324 150 C 340 136 352 118 344 98 C 360 78 346 58 358 36 Z"
        style={paper(5, 0.85)}
      />
      {/* ribbon */}
      <path d="M150 34 C 176 14 204 54 232 34 C 258 16 280 46 300 30" style={{ fill: "none", stroke: "var(--ev-c5)", strokeWidth: 5, strokeLinecap: "round", opacity: 0.75 }} />
      {/* small dots */}
      <circle cx="222" cy="300" r="9" style={paper(5, 0.8)} />
      <circle cx="132" cy="64" r="6" style={paper(3)} />
      <circle cx="372" cy="232" r="7" style={paper(2)} />
    </svg>
  );
}

const CONFETTI = ["dot", "bar", "tri", "star", "dot", "squiggle", "bar", "dot", "tri", "star", "bar"] as const;

/** Confetti laid along an arc, each piece a different shape and colour. */
export function ConfettiArc({ className = "" }: { className?: string }) {
  const pieces = CONFETTI.map((kind, i) => {
    const t = i / (CONFETTI.length - 1);
    const angle = Math.PI * (1.08 + 0.84 * t);
    // Rounded so the server and the browser print identical coordinates.
    const round = (n: number) => Math.round(n * 10) / 10;
    return { kind, x: round(160 + Math.cos(angle) * 140), y: round(150 + Math.sin(angle) * 110), rot: (i * 47) % 360, color: `var(--ev-c${(i % 4) + 2})` };
  });
  return (
    <svg viewBox="12 30 296 46" aria-hidden className={`pointer-events-none ${className}`}>
      {pieces.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(1.55)`} style={{ fill: p.color, stroke: p.color }}>
          {p.kind === "dot" && <circle r="4" stroke="none" />}
          {p.kind === "bar" && <rect x="-7" y="-2" width="14" height="4" rx="2" stroke="none" />}
          {p.kind === "tri" && <path d="M0 -5 L5 4 L-5 4 Z" stroke="none" />}
          {p.kind === "star" && <path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" stroke="none" />}
          {p.kind === "squiggle" && <path d="M-8 0 q 2 -4 4 0 t 4 0 t 4 0 t 4 0" fill="none" strokeWidth="2" strokeLinecap="round" />}
        </g>
      ))}
    </svg>
  );
}

/** A hand-drawn underline. */
export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 14" aria-hidden className={`pointer-events-none ${className}`}>
      <path d="M4 8 C 18 2 28 12 42 7 S 66 2 80 7 S 104 12 118 7 S 142 2 156 7" style={{ fill: "none", stroke: "var(--ev-c3)", strokeWidth: 3, strokeLinecap: "round" }} />
    </svg>
  );
}

/** The wavy hem between the invitation and the tinted band below it. */
function WaveHem() {
  return (
    <svg viewBox="0 0 390 28" preserveAspectRatio="none" aria-hidden className="block h-7 w-full">
      <path d="M0 14 C 32 2 64 2 97 14 S 162 26 195 14 S 260 2 292 14 S 357 26 390 14 V 28 H 0 Z" className="fill-petal" />
    </svg>
  );
}

export function JoyfulInvitation({ category, content, uploadHref, albumHref, submissionsOpen = true, badge = "Demo event", children, topBar, frame }: InvitationProps) {
  const copy = EVENT_COPY[category];
  const headline = copy.headline === "hosts" ? content.hosts : content.name;
  const date = dateParts(content.date);
  const button = "inline-flex h-13 items-center justify-center gap-2 rounded-full px-7 text-base font-semibold transition-transform active:scale-[0.98]";

  return (
    <div className={`relative flex flex-col overflow-x-clip bg-ivory text-ink ${pageHeight(frame)}`}>
      {topBar}
      <div className="relative flex-1">
        <BrandBar badge={badge} frame={frame} />
        {/* Collage */}
        <div className="relative mx-auto h-[24rem] max-w-3xl @xl:h-[28rem]">
          <Cutouts className="absolute inset-0 h-full w-full" />
          <div className="absolute left-1/2 top-[3.75rem] w-[62%] max-w-[17rem] -translate-x-1/2 @xl:top-20">
            <div aria-hidden className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-[46%_54%_48%_52%/58%_56%_44%_42%] border-[2.5px] border-burgundy" />
            <div className="relative aspect-[5/6] overflow-hidden rounded-[46%_54%_48%_52%/58%_56%_44%_42%] bg-paper">
              <Image
                src={content.cover.src}
                alt={content.cover.alt}
                fill
                loading={frame ? "lazy" : "eager"}
                fetchPriority={frame ? undefined : "high"}
                sizes={frame ? "240px" : "(min-width: 640px) 17rem, 62vw"}
                className="object-cover"
              />
            </div>
            {/* Date stamp */}
            <p
              className="absolute -bottom-5 -right-9 flex size-[5.5rem] -rotate-[10deg] flex-col items-center justify-center rounded-full bg-burgundy text-center leading-none text-[var(--ev-on-heading)] shadow-[0_8px_20px_-10px_rgb(0_0_0/0.45)]"
              aria-label={`${date.weekday} ${date.day} ${date.month} ${date.year}`}
            >
              <span aria-hidden className="text-[0.62rem] font-semibold uppercase tracking-[0.2em]">
                {date.weekday.slice(0, 3)}
              </span>
              <span aria-hidden className="font-display mt-0.5 text-[2rem] font-semibold">
                {date.day}
              </span>
              <span aria-hidden className="text-[0.62rem] font-semibold uppercase tracking-[0.2em]">
                {date.monthShort}
              </span>
            </p>
          </div>
        </div>

        <main className="relative">
          <section aria-labelledby="event-title" className="relative mx-auto max-w-xl px-6 pt-4 text-center">
            <ConfettiArc className="mx-auto -mb-2 w-64" />
            <p className="font-display text-[1.35rem] italic text-rosewood">{copy.invitationLabel}</p>
            <h1 id="event-title" className="mt-1 text-[2.9rem] font-semibold leading-[0.98] text-burgundy @xl:text-[3.6rem]">
              {headline}
            </h1>
            <Squiggle className="mx-auto mt-3 w-36" />
            <p className="mt-4 font-semibold text-burgundy">
              {date.weekday}, {date.day} {date.month} {date.year}
            </p>
            <p className="mt-0.5 text-muted">{content.venue}</p>

            {content.welcomeMessage && (
              <div className="relative mx-auto mt-8 max-w-md">
                <p className="font-display rounded-[1.75rem] bg-petal px-6 py-5 text-[1.2rem] italic leading-snug text-ink">{content.welcomeMessage}</p>
                <span aria-hidden className="absolute -bottom-2 left-10 size-5 rotate-45 rounded-[3px] bg-petal" />
              </div>
            )}

            <div className="mt-9 flex flex-col gap-3 @xl:flex-row @xl:justify-center">
              {submissionsOpen ? (
                <Link href={uploadHref} className={`${button} bg-burgundy text-[var(--ev-on-heading)] shadow-[0_6px_0_-1px_var(--ev-c3)] hover:bg-wine`}>
                  <Camera className="size-5" aria-hidden /> Share a memory
                </Link>
              ) : (
                <span aria-disabled="true" className={`${button} cursor-not-allowed bg-burgundy/50 text-[var(--ev-on-heading)]`}>
                  <Lock className="size-5" aria-hidden /> Submissions closed
                </span>
              )}
              <Link href={albumHref} className={`${button} border-2 border-burgundy text-burgundy hover:bg-petal`}>
                <Images className="size-5" aria-hidden /> See the album
              </Link>
            </div>
            {!submissionsOpen && <p className="mt-4 text-sm text-muted">The hosts have closed new submissions. You can still browse the album.</p>}
          </section>

          <div className="mt-14">
            <WaveHem />
            <div className="bg-petal px-4 pb-14 pt-4">{children}</div>
          </div>
        </main>
      </div>
      <footer className="bg-petal px-5 pb-7 text-center text-sm text-muted">A demo event created with Evermory</footer>
    </div>
  );
}

// --- Upload page and gallery header ----------------------------------------------------

export function JoyfulHeader({ eyebrow, title, meta, children }: { eyebrow: string; title: string; meta?: string; children?: ReactNode }) {
  return (
    <header className="relative mx-auto max-w-2xl text-center">
      <ConfettiArc className="mx-auto -mb-1 w-56" />
      <p className="font-display text-[1.3rem] italic text-rosewood">{eyebrow}</p>
      <h1 className="mt-1 text-[2.6rem] font-semibold leading-[1] text-burgundy @xl:text-[3.4rem]">{title}</h1>
      <Squiggle className="mx-auto mt-3 w-32" />
      {meta && <p className="mt-3 font-semibold text-muted">{meta}</p>}
      {children}
    </header>
  );
}

/** Instant-camera prints, each with a strip of coloured tape and a gentle tilt. */
export const joyfulPrint = {
  card: "bg-card p-3 pb-4 shadow-[0_10px_24px_-14px_rgb(0_0_0/0.35)]",
  frame: "rounded-[0.35rem]",
  caption: "font-display text-[1.12rem] italic leading-snug text-burgundy",
  name: "text-sm font-semibold text-rosewood",
};
