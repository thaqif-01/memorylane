import { Camera, Images, Lock, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/layout/logo";
import { Botanical } from "@/components/ui/botanical";
import { formatEventDate } from "@/lib/format";
import type { EventTheme } from "@/lib/themes";
import type { ImageAsset } from "@/lib/types";
import { ThemeOrnamentMark } from "./theme-ornament";

export interface InvitationContent {
  name: string;
  hosts: string;
  date: string;
  venue: string;
  welcomeMessage: string;
  cover: ImageAsset;
}

interface EventInvitationProps {
  theme: EventTheme;
  content: InvitationContent;
  uploadHref: string;
  albumHref: string;
  submissionsOpen?: boolean;
  /** Shown under the buttons: memory count, previews, theme samples. */
  children?: ReactNode;
  topBar?: ReactNode;
}

// The page guests land on after scanning the QR code. Mobile first: most
// guests open it on a phone at the venue. Every theme shares this structure.
export function EventInvitation({
  theme,
  content,
  uploadHref,
  albumHref,
  submissionsOpen = true,
  children,
  topBar,
}: EventInvitationProps) {
  const c = theme.classes;
  const headline = theme.headline === "hosts" ? content.hosts : content.name;
  const buttonBase = "inline-flex h-13 items-center justify-center gap-2 px-7 text-base font-bold transition-colors";

  return (
    <div className={`flex min-h-dvh flex-col ${c.page}`}>
      {topBar}
      <div className="relative">
        <div className="relative h-[46vh] min-h-80 w-full overflow-hidden sm:h-[58vh] sm:max-h-[640px]">
          <Image
            src={content.cover.src}
            alt={content.cover.alt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="object-cover"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${c.coverFade}`} />
        </div>
        <div className="absolute inset-x-0 top-0">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
            <Link
              href="/"
              className="inline-flex items-center rounded-lg bg-burgundy/80 px-3.5 py-2 text-blush backdrop-blur-sm hover:bg-burgundy"
              aria-label="Evermory home"
            >
              <Wordmark className="text-lg" />
            </Link>
            <span className="rounded-lg bg-burgundy/80 px-3 py-2 text-sm text-blush backdrop-blur-sm">Demo event</span>
          </div>
        </div>
      </div>

      <main className="relative -mt-36 flex-1 overflow-x-clip px-4 pb-16 sm:-mt-44 sm:px-8">
        {/* Arch-topped card: the brand motif, like a stationery cut-out. */}
        <section
          aria-labelledby="event-title"
          className={`relative mx-auto max-w-xl rounded-t-full px-6 pb-10 pt-20 text-center sm:px-12 sm:pt-28 ${c.surface}`}
        >
          {theme.botanicals && (
            <>
              {/* Printed-invitation details: a fine inner border and rose sprays
                  reaching in from outside the card, never over its content. */}
              <div aria-hidden className="pointer-events-none absolute inset-2.5 rounded-t-full border border-[#dcc9a6]/70" />
              <Botanical name="roseCornerSpray" className="absolute -left-44 bottom-28 hidden w-56 text-[#a8b8a8] md:block" />
              <Botanical name="roseCornerSpray" flip="x" className="absolute -right-44 bottom-28 hidden w-56 text-[#a8b8a8] md:block" />
            </>
          )}
          <ThemeOrnamentMark type={theme.ornament} className="mx-auto" />
          <p className={`mt-6 text-lg ${c.eyebrow}`}>{theme.invitationLabel}</p>
          <h1 id="event-title" className={`mt-2 text-[2.5rem] leading-[1.1] sm:text-[3.2rem] ${c.heading}`}>
            {headline}
          </h1>
          <p className={`mt-5 font-bold ${c.accent}`}>{formatEventDate(content.date)}</p>
          <p className={`mt-1.5 inline-flex items-start gap-1.5 ${c.muted}`}>
            <MapPin className="mt-1 size-4 shrink-0" aria-hidden />
            {content.venue}
          </p>
          <p className="mx-auto mt-7 max-w-md font-serif text-[1.35rem] italic leading-relaxed">
            {content.welcomeMessage}
          </p>

          <div className="mt-9 flex flex-col gap-3">
            {submissionsOpen ? (
              <Link href={uploadHref} className={`${buttonBase} ${c.primaryButton}`}>
                <Camera className="size-5" aria-hidden />
                Upload Your Memory
              </Link>
            ) : (
              <span className={`${buttonBase} ${c.primaryButton} cursor-not-allowed opacity-50`} aria-disabled="true">
                <Lock className="size-5" aria-hidden />
                Submissions closed
              </span>
            )}
            <Link href={albumHref} className={`${buttonBase} ${c.secondaryButton}`}>
              <Images className="size-5" aria-hidden />
              View Memories
            </Link>
          </div>
          {!submissionsOpen && (
            <p className={`mt-4 text-sm ${c.muted}`}>
              The hosts have closed new submissions. You can still browse the album.
            </p>
          )}
          {theme.botanicals && <Botanical name="roseBloom" className="mx-auto mt-9 w-9 text-[#cdb68f]" />}
        </section>

        {children}
      </main>

      <footer className={`border-t px-5 py-6 text-center text-sm sm:px-8 ${c.rule} ${c.muted}`}>
        A demo event created with Evermory
      </footer>
    </div>
  );
}
