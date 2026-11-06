import { Images } from "lucide-react";
import Link from "next/link";
import { coupleNames, DEFAULT_WELCOME, eventDateLabel, frameDetails, venueLabel } from "@/lib/events/format";
import type { WeddingEvent } from "@/lib/events/types";
import { Floral } from "./floral";
import { ShareMemoriesButton, ShareMemoriesProvider } from "./share-memories";
import { RecentMemories } from "./wedding-album";

// The page guests land on after scanning the wedding QR code. Designed for a
// phone held at the venue first: the opening screen is the invitation itself.
export function WeddingInvitation({ event }: { event: WeddingEvent }) {
  const albumHref = `/${event.slug}/album`;

  return (
    <ShareMemoriesProvider slug={event.slug} uploadsEnabled={event.uploadsEnabled} albumHref={albumHref} frameDetails={frameDetails(event)}>
      <main className="flex-1 overflow-x-clip">
        <Hero event={event} albumHref={albumHref} />
        <Welcome event={event} />
        <ShareSection event={event} albumHref={albumHref} />
      </main>
      <WeddingFooter />
    </ShareMemoriesProvider>
  );
}

function Hero({ event, albumHref }: { event: WeddingEvent; albumHref: string }) {
  return (
    <section
      aria-labelledby="couple-names"
      className="relative isolate flex min-h-svh flex-col items-center justify-center px-6 pb-20 pt-[clamp(11rem,54vw,16rem)] text-center sm:pt-40"
    >
      {/* Soft watercolour sky behind everything. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(60% 40% at 15% 8%, #dcebfa 0%, transparent 70%), radial-gradient(55% 38% at 92% 6%, #e6f0fb 0%, transparent 70%), radial-gradient(70% 45% at 50% 105%, #dcebfa 0%, transparent 70%), #f5f8fc",
        }}
      />
      <Floral
        name="corner"
        priority
        sizes="(min-width: 1024px) 560px, (min-width: 640px) 420px, 92vw"
        className="absolute -left-[20vw] -top-[12vw] -z-10 w-[92vw] max-w-[560px] sm:-left-16 sm:-top-10 sm:w-[420px] lg:w-[560px]"
      />
      <Floral
        name="corner"
        flip="x"
        priority
        sizes="(min-width: 1024px) 460px, (min-width: 640px) 340px, 70vw"
        className="absolute -right-[22vw] -top-[16vw] -z-10 w-[70vw] max-w-[460px] opacity-90 sm:-right-16 sm:-top-14 sm:w-[340px] lg:w-[460px]"
      />
      <Floral
        name="cluster"
        sizes="(min-width: 640px) 420px, 92vw"
        className="absolute -bottom-6 left-1/2 -z-10 w-[92vw] max-w-[420px] -translate-x-1/2 opacity-80"
      />

      <p className="text-[0.78rem] font-bold uppercase tracking-[0.34em] text-bb-slate">{event.eventTitle}</p>

      <h1 id="couple-names" className="mt-5 font-wedding font-medium leading-[0.95] text-bb-ink">
        <span className="block text-[clamp(2.9rem,13vw,5.5rem)]">{event.groomName}</span>
        <span aria-hidden className="-my-1 block font-script text-[clamp(3.6rem,16vw,6rem)] font-normal leading-[1.1] text-bb-slate/80">
          &amp;
        </span>
        <span className="sr-only">and</span>
        <span className="block text-[clamp(2.9rem,13vw,5.5rem)]">{event.brideName}</span>
      </h1>

      <Floral name="divider" sizes="240px" className="mt-6 w-56 sm:w-64" />

      <div className="mt-5 space-y-1.5">
        <p className="font-wedding text-[1.4rem] italic leading-snug text-bb-ink">{eventDateLabel(event)}</p>
        <p className="mx-auto max-w-xs text-[0.82rem] font-bold uppercase tracking-[0.2em] text-bb-slate">{venueLabel(event)}</p>
      </div>

      <div className="mt-10 flex w-full max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
        <ShareMemoriesButton />
        <Link
          href={albumHref}
          className="inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full border border-bb-soft bg-white/70 px-8 text-[0.95rem] font-bold tracking-wide text-bb-ink backdrop-blur-sm transition-colors hover:border-bb-slate hover:bg-white"
        >
          <Images className="size-5" aria-hidden />
          View the Album
        </Link>
      </div>
    </section>
  );
}

function Welcome({ event }: { event: WeddingEvent }) {
  const message = event.welcomeMessage?.trim() || DEFAULT_WELCOME;

  if (!event.coverImageUrl) {
    return (
      <section aria-label="Welcome" className="relative px-6 py-20 text-center sm:py-28">
        <Floral name="rose" sizes="96px" className="mx-auto w-20" />
        <p className="mx-auto mt-6 max-w-xl font-wedding text-[1.65rem] italic leading-[1.45] text-bb-ink sm:text-3xl">
          &ldquo;{message}&rdquo;
        </p>
        <p className="mt-6 font-script text-3xl text-bb-slate">{coupleNames(event)}</p>
      </section>
    );
  }

  return (
    <section aria-label="Welcome" className="relative px-6 py-20 sm:py-28">
      <div className="mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
        <div className="relative mx-auto w-full max-w-[19rem] md:max-w-sm">
          <div className="overflow-hidden rounded-t-full border-[10px] border-white bg-bb-sky shadow-[0_30px_60px_-30px_rgb(37_54_74/0.45)]">
            {/* Signed storage URL for the couple's chosen cover photo. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={event.coverImageUrl} alt={coupleNames(event)} className="aspect-[4/5] w-full object-cover" />
          </div>
          <Floral name="cluster" sizes="300px" className="absolute -bottom-12 -left-14 w-64" />
        </div>
        <div className="text-center md:text-left">
          <p className="text-[0.78rem] font-bold uppercase tracking-[0.3em] text-bb-slate">Welcome</p>
          <p className="mt-5 font-wedding text-[1.65rem] italic leading-[1.45] text-bb-ink sm:text-3xl">&ldquo;{message}&rdquo;</p>
          <p className="mt-6 font-script text-3xl text-bb-slate">{coupleNames(event)}</p>
        </div>
      </div>
    </section>
  );
}

function ShareSection({ event, albumHref }: { event: WeddingEvent; albumHref: string }) {
  const steps = ["Tap “Share Your Memories”", "Choose photos or take one now", "Add your name and a wish"];
  return (
    <section aria-labelledby="share-title" className="relative overflow-clip border-t border-bb-line bg-white px-6 py-20 sm:py-24">
      <Floral name="corner" flip="xy" sizes="320px" className="absolute -bottom-16 -right-20 w-72 opacity-60 sm:w-96" />
      <div className="relative mx-auto max-w-3xl text-center">
        <h2 id="share-title" className="font-wedding text-[2.3rem] font-medium leading-tight sm:text-5xl">
          Upload your memories
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[1.05rem] leading-relaxed text-bb-slate">
          Every candid smile and quiet moment you capture helps {coupleNames(event)} relive their day.
        </p>

        <ol className="mx-auto mt-10 grid max-w-2xl gap-6 text-left sm:grid-cols-3 sm:gap-8 sm:text-center">
          {steps.map((step, i) => (
            <li key={step} className="flex items-baseline gap-4 sm:flex-col sm:items-center sm:gap-2">
              <span className="font-wedding text-3xl italic text-bb-soft">{i + 1}</span>
              <span className="text-[1.02rem] leading-snug text-bb-ink">{step}</span>
            </li>
          ))}
        </ol>

        <ShareMemoriesButton className="mt-10 w-full max-w-xs sm:w-auto" />

        <div className="mt-16">
          <p className="mb-5 text-[0.78rem] font-bold uppercase tracking-[0.3em] text-bb-slate">Recently shared</p>
          <RecentMemories slug={event.slug} albumHref={albumHref} />
          <Link href={albumHref} className="mt-6 inline-flex min-h-12 items-center font-bold text-bb-ink underline decoration-bb-soft decoration-2 underline-offset-[6px] hover:decoration-bb-slate">
            See the whole album
          </Link>
        </div>
      </div>
    </section>
  );
}

export function WeddingFooter() {
  return (
    <footer className="border-t border-bb-line px-6 py-8 text-center text-sm text-bb-slate">
      A digital guestbook by <span className="font-wedding text-base font-semibold text-bb-ink">Evermory</span>
    </footer>
  );
}
