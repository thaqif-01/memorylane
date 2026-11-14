import { ArrowUpRight, Camera, Images, Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { EVENT_COPY } from "@/lib/event-design";
import { BrandBar, dateParts, pageHeight, splitNames, type InvitationProps } from "./shared";

// MODERN: architectural minimalism. A drawing grid of hairline columns, an
// asymmetric photograph over a solid block of the palette's deepest colour,
// an offset hairline frame and a draughtsman's title block for the details.
// Type is Jost, set tight and large, with small tracked labels.
// Palette roles: heading colour for the block and type, --ev-c3 for lines.

const line = "color-mix(in oklab, var(--ev-c3) 55%, transparent)";

/** A registration mark, like the corner of a technical drawing. */
function Crosshair({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`pointer-events-none ${className}`}>
      <circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <path d="M12 0v24M0 12h24" stroke="currentColor" strokeWidth="0.8" />
    </svg>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <span className="block text-[0.62rem] font-medium uppercase tracking-[0.26em] text-muted">{children}</span>;
}

export function ModernInvitation({ category, content, uploadHref, albumHref, submissionsOpen = true, badge = "Demo event", children, topBar, frame }: InvitationProps) {
  const copy = EVENT_COPY[category];
  const headline = copy.headline === "hosts" ? content.hosts : content.name;
  const names = splitNames(headline);
  const date = dateParts(content.date);
  const button = "inline-flex h-14 items-center justify-between gap-3 px-5 text-[0.78rem] font-medium uppercase tracking-[0.2em] transition-colors";

  return (
    <div className={`relative flex flex-col overflow-x-clip bg-ivory text-ink ${pageHeight(frame)}`}>
      {topBar}
      <div className="ev-columns relative flex-1">
        <BrandBar badge={badge} frame={frame} />
        <main className={`mx-auto grid max-w-6xl gap-x-16 px-5 pb-16 pt-20 @xl:px-8 @3xl:grid-cols-[1fr_1.05fr] @3xl:items-center @3xl:pt-28`}>
          {/* Photograph over a colour block, with an offset hairline frame */}
          <div className="relative @3xl:order-2">
            <div aria-hidden className="absolute -right-16 -top-12 size-44 rounded-full border" style={{ borderColor: line }} />
            <div className="relative ml-auto w-[82%] @xl:w-[72%] @3xl:w-[86%]">
              <div aria-hidden className="absolute -bottom-6 -left-7 top-14 w-[58%] bg-burgundy" />
              <div className="relative aspect-[4/5] overflow-hidden bg-paper">
                <Image
                  src={content.cover.src}
                  alt={content.cover.alt}
                  fill
                  loading={frame ? "lazy" : "eager"}
                  fetchPriority={frame ? undefined : "high"}
                  sizes={frame ? "300px" : "(min-width: 768px) 40vw, 82vw"}
                  className="object-cover"
                />
              </div>
              <div aria-hidden className="pointer-events-none absolute -bottom-3 -right-3 left-3 top-3 border" style={{ borderColor: line }} />
              {/* The date runs up the colour block, like a drawing's edge label. */}
              <span
                aria-hidden
                className="absolute -left-[1.2rem] bottom-1 z-10 rotate-180 whitespace-nowrap text-[0.62rem] font-medium uppercase tracking-[0.32em] text-[var(--ev-on-heading)] [writing-mode:vertical-rl]"
              >
                {date.numeric}
              </span>
            </div>
            <Crosshair className="absolute -bottom-10 left-0 size-5 text-burgundy/50" />
          </div>

          {/* Text */}
          <section aria-labelledby="event-title" className="mt-16 @3xl:order-1 @3xl:mt-0">
            <p className="flex items-center gap-3 text-[0.68rem] font-medium uppercase tracking-[0.3em] text-rosewood">
              <span aria-hidden className="h-px w-10 bg-burgundy" />
              {copy.invitationLabel}
            </p>
            <h1 id="event-title" className="mt-5 text-[2.9rem] leading-[0.95] text-burgundy @xl:text-[3.8rem]">
              {names ? (
                <>
                  {names[0]}
                  <span className="block font-light text-rosewood">&amp; {names[1]}</span>
                </>
              ) : (
                headline
              )}
            </h1>

            <dl className="mt-10 grid grid-cols-2 border-l border-t" style={{ borderColor: line }}>
              <div className="border-b border-r px-3 py-3" style={{ borderColor: line }}>
                <dt>
                  <Label>Date</Label>
                </dt>
                <dd className="mt-1 text-[1.05rem] font-medium text-burgundy">
                  {date.day} {date.month} {date.year}
                </dd>
              </div>
              <div className="border-b border-r px-3 py-3" style={{ borderColor: line }}>
                <dt>
                  <Label>Day</Label>
                </dt>
                <dd className="mt-1 text-[1.05rem] font-medium text-burgundy">{date.weekday}</dd>
              </div>
              <div className="col-span-2 border-b border-r px-3 py-3" style={{ borderColor: line }}>
                <dt>
                  <Label>Venue</Label>
                </dt>
                <dd className="mt-1 text-[1.05rem] font-medium text-burgundy">{content.venue}</dd>
              </div>
            </dl>

            {content.welcomeMessage && <p className="mt-8 max-w-md border-l-2 border-burgundy pl-4 text-[1.05rem] leading-relaxed text-ink">{content.welcomeMessage}</p>}

            <div className="mt-10 grid max-w-md gap-2">
              {submissionsOpen ? (
                <Link href={uploadHref} className={`${button} bg-burgundy text-[var(--ev-on-heading)] hover:bg-wine`}>
                  <span className="inline-flex items-center gap-3">
                    <Camera className="size-4" strokeWidth={1.5} aria-hidden /> Upload your memory
                  </span>
                  <ArrowUpRight className="size-4" strokeWidth={1.5} aria-hidden />
                </Link>
              ) : (
                <span aria-disabled="true" className={`${button} cursor-not-allowed bg-burgundy/50 text-[var(--ev-on-heading)]`}>
                  <span className="inline-flex items-center gap-3">
                    <Lock className="size-4" aria-hidden /> Submissions closed
                  </span>
                </span>
              )}
              <Link href={albumHref} className={`${button} border border-burgundy text-burgundy hover:bg-petal`}>
                <span className="inline-flex items-center gap-3">
                  <Images className="size-4" strokeWidth={1.5} aria-hidden /> View memories
                </span>
                <ArrowUpRight className="size-4" strokeWidth={1.5} aria-hidden />
              </Link>
            </div>
            {!submissionsOpen && <p className="mt-4 text-sm text-muted">The hosts have closed new submissions. You can still browse the album.</p>}
          </section>
          {children && <div className="@3xl:order-3 @3xl:col-span-2">{children}</div>}
        </main>
      </div>
      <footer className="border-t px-5 py-6 text-[0.62rem] uppercase tracking-[0.26em] text-muted @xl:px-8" style={{ borderColor: line }}>
        <span className="mx-auto block max-w-6xl">A demo event created with Evermory</span>
      </footer>
    </div>
  );
}

// --- Upload page and gallery header ----------------------------------------------------

export function ModernHeader({ eyebrow, title, meta, children }: { eyebrow: string; title: string; meta?: string; children?: ReactNode }) {
  return (
    <header className="relative mx-auto max-w-5xl border-b pb-8" style={{ borderColor: line }}>
      <Crosshair className="absolute -top-2 right-0 size-5 text-burgundy/40" />
      <p className="flex items-center gap-3 text-[0.68rem] font-medium uppercase tracking-[0.3em] text-rosewood">
        <span aria-hidden className="h-px w-10 bg-burgundy" />
        {eyebrow}
      </p>
      <h1 className="mt-4 max-w-3xl text-[2.6rem] leading-[0.98] text-burgundy @xl:text-[3.6rem]">{title}</h1>
      {meta && <p className="mt-4 text-[0.68rem] font-medium uppercase tracking-[0.26em] text-muted">{meta}</p>}
      {children}
    </header>
  );
}

/** Unmounted photographs with an indexed caption under a hairline. */
export const modernPrint = {
  card: "bg-transparent",
  frame: "",
  caption: "text-[0.98rem] leading-snug text-ink",
  name: "text-[0.62rem] font-medium uppercase tracking-[0.26em] text-muted",
};
