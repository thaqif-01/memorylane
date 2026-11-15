import { Camera, Images, Lock, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { EVENT_COPY } from "@/lib/event-design";
import { BotanicalBorder, BotanicalDivider, CornerArrangement, Monogram } from "./botanical-art";
import { BrandBar, dateParts, pageHeight, splitNames, type InvitationProps } from "./shared";

// BOTANICAL: "English Garden × Fine Art Watercolor". A luxury stationery
// suite translated to the guest pages. The invitation is a double-ruled card
// on laid paper, dressed at three corners with original watercolor
// arrangements (botanical-art.tsx), set in Cormorant Garamond with small-caps
// details. The cover photo follows as a framed photo card. Florals frame the
// content and never sit behind text, buttons, fields or photographs.

const smallCaps = "text-[0.74rem] font-semibold uppercase tracking-[0.2em]";

// --- Invitation -----------------------------------------------------------------

export function BotanicalInvitation({ category, content, uploadHref, albumHref, submissionsOpen = true, badge = "Demo event", children, topBar, frame }: InvitationProps) {
  const copy = EVENT_COPY[category];
  const headline = copy.headline === "hosts" ? content.hosts : content.name;
  const names = splitNames(headline);
  const date = dateParts(content.date);
  const button = "inline-flex h-12 items-center justify-center gap-2 rounded-[2px] px-6 text-[0.8rem] font-semibold uppercase tracking-[0.16em] transition-colors";

  return (
    <div className={`ev-paper relative flex flex-col overflow-x-clip text-ink ${pageHeight(frame)}`}>
      {topBar}
      <div className="relative flex-1">
        <BrandBar badge={badge} frame={frame} />
        <main className="px-4 pb-16 pt-24 @xl:px-8 @xl:pt-32">
          {/* The invitation card */}
          <section
            aria-labelledby="event-title"
            className="relative mx-auto max-w-[33rem] bg-cream px-8 pb-16 pt-[13.5rem] text-center shadow-[0_1px_1px_rgb(0_0_0/0.04),0_26px_50px_-30px_rgb(0_0_0/0.38)] @xl:px-16 @xl:pt-[15rem]"
          >
            <BotanicalBorder />
            <CornerArrangement variant="lush" className="absolute -left-9 -top-12 w-[84%] max-w-[25rem]" />
            <CornerArrangement variant="light" className="absolute -right-7 -top-9 w-[52%] max-w-[16rem]" style={{ transform: "scaleX(-1)" }} />
            <CornerArrangement variant="light" className="absolute -bottom-9 -right-7 w-[48%] max-w-[15rem]" style={{ transform: "rotate(180deg)" }} />

            <div className="relative">
              {names ? <Monogram first={names[0].charAt(0)} second={names[1].charAt(0)} /> : <BotanicalDivider className="mx-auto w-40" />}
              <p className={`mt-7 text-rosewood ${smallCaps}`}>{copy.invitationLabel}</p>
              <h1 id="event-title" className="mt-4 text-burgundy">
                {names ? (
                  <>
                    <span className="block text-[2.9rem] leading-[0.98] @xl:text-[3.6rem]">{names[0]}</span>
                    <span className="block py-1.5 text-[1.5rem] italic leading-none text-rosewood">and</span>
                    <span className="block text-[2.9rem] leading-[0.98] @xl:text-[3.6rem]">{names[1]}</span>
                  </>
                ) : (
                  <span className="block text-[2.6rem] leading-[1.02] @xl:text-[3.3rem]">{headline}</span>
                )}
              </h1>

              <BotanicalDivider className="mx-auto mt-7 w-44" />

              <p className={`mt-6 text-burgundy ${smallCaps}`}>
                {date.weekday}, {date.day} {date.month} {date.year}
              </p>
              <p className="font-display mt-2 text-[1.25rem] italic leading-snug text-ink">{content.venue}</p>
              {content.welcomeMessage && <p className="font-display mx-auto mt-6 max-w-[22rem] text-[1.2rem] leading-snug text-muted">{content.welcomeMessage}</p>}

              <div className="mx-auto mt-9 grid max-w-xs gap-2.5">
                {submissionsOpen ? (
                  <Link href={uploadHref} className={`${button} bg-burgundy text-[var(--ev-on-heading)] hover:bg-wine`}>
                    <Camera className="size-4" strokeWidth={1.6} aria-hidden /> Share a memory
                  </Link>
                ) : (
                  <span aria-disabled="true" className={`${button} cursor-not-allowed bg-burgundy/50 text-[var(--ev-on-heading)]`}>
                    <Lock className="size-4" aria-hidden /> Submissions closed
                  </span>
                )}
                <Link href={albumHref} className={`${button} border border-burgundy/35 text-burgundy hover:bg-petal`}>
                  <Images className="size-4" strokeWidth={1.6} aria-hidden /> View the album
                </Link>
              </div>
              {!submissionsOpen && <p className="mt-4 text-sm text-muted">The hosts have closed new submissions. You can still browse the album.</p>}
            </div>
          </section>

          {/* The photo card: the cover in an arched window with a fine double frame. */}
          <figure className="relative mx-auto mt-14 max-w-[22rem] bg-cream px-6 pb-7 pt-6 shadow-[0_1px_1px_rgb(0_0_0/0.04),0_20px_40px_-28px_rgb(0_0_0/0.35)]">
            <div aria-hidden className="pointer-events-none absolute inset-2.5 border" style={{ borderColor: "color-mix(in oklab, var(--bf-line) 60%, transparent)" }} />
            <div className="relative mx-auto w-[86%]">
              <div aria-hidden className="absolute -inset-[7px] rounded-t-full border" style={{ borderColor: "color-mix(in oklab, var(--bf-line) 90%, transparent)" }} />
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-paper">
                <Image
                  src={content.cover.src}
                  alt={content.cover.alt}
                  fill
                  loading={frame ? "lazy" : "eager"}
                  sizes={frame ? "240px" : "(min-width: 640px) 18rem, 78vw"}
                  className="object-cover"
                />
              </div>
            </div>
            <figcaption className="font-display relative mt-5 flex items-center justify-center gap-1.5 text-[1.05rem] italic text-muted">
              <MapPin className="size-3.5 shrink-0" strokeWidth={1.6} aria-hidden /> {content.venue}
            </figcaption>
            <CornerArrangement variant="light" className="absolute -bottom-7 -left-8 w-[42%]" style={{ transform: "scaleY(-1)" }} />
          </figure>

          {children}
        </main>
      </div>
      <footer className="font-display px-5 pb-8 text-center text-[1.05rem] italic text-muted">A demo event created with Evermory</footer>
    </div>
  );
}

// --- Upload page and gallery header ----------------------------------------------------

/**
 * The heading for the upload page and the gallery: a quiet arrangement in each
 * top corner (lush on the left, light on the right) above a centred title.
 * The flowers sit in the header's own space, clear of the form and the photos.
 */
export function BotanicalHeader({ eyebrow, title, meta, children }: { eyebrow: string; title: string; meta?: string; children?: ReactNode }) {
  return (
    <header className="relative mx-auto max-w-2xl px-2 pt-24 text-center @3xl:pt-28">
      <CornerArrangement variant="lush" className="absolute -left-6 -top-10 w-40 @3xl:-left-40 @3xl:w-60" />
      <CornerArrangement variant="light" className="absolute -right-4 -top-8 w-28 @3xl:-right-36 @3xl:w-44" style={{ transform: "scaleX(-1)" }} />
      <p className={`relative text-rosewood ${smallCaps}`}>{eyebrow}</p>
      <h1 className="relative mt-3 text-[2.6rem] leading-[1.04] text-burgundy @xl:text-[3.3rem]">{title}</h1>
      {meta && <p className={`relative mt-4 text-muted ${smallCaps} !text-[0.7rem] !font-medium`}>{meta}</p>}
      <BotanicalDivider className="relative mx-auto mt-6 w-44" />
      {children}
    </header>
  );
}

/** A photo mounted on a cream mat with a fine inner rule, caption in italic. */
export const botanicalPrint = {
  card: "bg-card p-3 shadow-[0_1px_1px_rgb(0_0_0/0.04),0_16px_32px_-24px_rgb(0_0_0/0.38)]",
  frame: "ring-1 ring-inset ring-[color-mix(in_oklab,var(--bf-line)_70%,transparent)]",
  caption: "font-display text-[1.2rem] italic leading-snug text-burgundy",
  name: "text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted",
};
