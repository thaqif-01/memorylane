import { Camera, Images, Lock, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/layout/logo";
import { DemoBadge } from "@/components/ui/demo-badge";
import { formatEventDate } from "@/lib/format";
import type { EventTheme } from "@/lib/themes";
import type { ImageAsset } from "@/lib/types";
import { ThemeOrnamentMark } from "./theme-ornament";

export interface InvitationContent {
  name: string;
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
  /** Extra content under the main invitation (memory strip, theme samples…). */
  children?: ReactNode;
  topBar?: ReactNode;
}

// The guest-facing invitation page. Shared by the live demo event and the
// theme previews so every theme uses the same structure.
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
  const buttonBase =
    "inline-flex h-12 items-center justify-center gap-2 px-7 text-[0.95rem] font-medium transition-colors";

  return (
    <div className={`flex min-h-dvh flex-col ${c.page}`}>
      {topBar}
      <div className="relative">
        <div className="relative h-[42vh] min-h-72 w-full overflow-hidden sm:h-[58vh] sm:max-h-[640px]">
          <Image
            src={content.cover.src}
            alt={content.cover.alt}
            fill
            preload
            sizes="100vw"
            className="object-cover"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${c.coverFade}`} />
        </div>
        <div className="absolute inset-x-0 top-0">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-black/25 px-3 py-1.5 text-sm text-white backdrop-blur-sm hover:bg-black/35"
            >
              <LogoMark className="size-5" />
              MemoryLane
            </Link>
            <DemoBadge className="bg-black/25 text-white backdrop-blur-sm" label="Demo event" />
          </div>
        </div>
      </div>

      <main className="relative -mt-28 flex-1 px-5 pb-16 sm:-mt-36 sm:px-8">
        <section className="mx-auto max-w-2xl text-center" aria-labelledby="event-title">
          <ThemeOrnamentMark type={theme.ornament} className="mx-auto" />
          <p className={`mt-6 ${c.eyebrow}`}>{formatEventDate(content.date)}</p>
          <h1 id="event-title" className={`mt-4 text-[2.6rem] leading-[1.05] sm:text-6xl ${c.heading}`}>
            {content.name}
          </h1>
          <p className={`mt-4 inline-flex items-center gap-1.5 text-sm ${c.muted}`}>
            <MapPin className="size-4" aria-hidden />
            {content.venue}
          </p>
          <p
            className={`mx-auto mt-8 max-w-lg text-xl leading-relaxed ${
              theme.ornament === "floral" ? "font-serif text-2xl italic" : ""
            }`}
          >
            {content.welcomeMessage}
          </p>

          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            {submissionsOpen ? (
              <Link href={uploadHref} className={`${buttonBase} ${c.primaryButton}`}>
                <Camera className="size-[1.1rem]" aria-hidden />
                Upload Your Memory
              </Link>
            ) : (
              <span
                className={`${buttonBase} ${c.primaryButton} cursor-not-allowed opacity-50`}
                aria-disabled="true"
              >
                <Lock className="size-[1.1rem]" aria-hidden />
                Submissions closed
              </span>
            )}
            <Link href={albumHref} className={`${buttonBase} ${c.secondaryButton}`}>
              <Images className="size-[1.1rem]" aria-hidden />
              View Memories
            </Link>
          </div>
          {!submissionsOpen && (
            <p className={`mt-4 text-sm ${c.muted}`}>
              The hosts have closed new submissions. You can still browse the album.
            </p>
          )}

          <ol className={`mx-auto mt-14 grid max-w-xl gap-4 border-t pt-8 text-left text-sm sm:grid-cols-3 ${c.rule}`}>
            {["Choose or take a photo", "Add a caption and your name", "See it in the shared album"].map((step, i) => (
              <li key={step} className="flex items-start gap-3 sm:flex-col sm:gap-2">
                <span className={`font-medium ${c.accent}`}>{String(i + 1).padStart(2, "0")}</span>
                <span className={c.muted}>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {children}
      </main>

      <footer className={`border-t px-5 py-6 text-center text-xs sm:px-8 ${c.rule} ${c.muted}`}>
        Demonstration only · Sample event created with MemoryLane
      </footer>
    </div>
  );
}
