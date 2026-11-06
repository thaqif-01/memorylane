import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventLoading, isNotConfigured, NotConfigured } from "@/components/wedding/event-states";
import { Floral } from "@/components/wedding/floral";
import { ShareMemoriesButton, ShareMemoriesProvider } from "@/components/wedding/share-memories";
import { WeddingAlbum } from "@/components/wedding/wedding-album";
import { WeddingFooter } from "@/components/wedding/wedding-invitation";
import { coupleNames, eventDateLabel, frameDetails } from "@/lib/events/format";
import { getPublicEvent } from "@/lib/events/server";

export async function generateMetadata({ params }: PageProps<"/[slug]/album">): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublicEvent(slug).catch(() => null);
  if (!event) return { title: "Album" };
  return {
    title: { absolute: `Album · ${coupleNames(event)}` },
    description: `Photos and wishes shared by guests at ${coupleNames(event)}'s wedding.`,
    robots: { index: false, follow: false },
  };
}

export default function AlbumPage({ params }: PageProps<"/[slug]/album">) {
  return (
    <Suspense fallback={<EventLoading label="Opening the album…" />}>
      <AlbumContent params={params} />
    </Suspense>
  );
}

async function AlbumContent({ params }: { params: PageProps<"/[slug]/album">["params"] }) {
  const { slug } = await params;
  let event;
  try {
    event = await getPublicEvent(slug);
  } catch (error) {
    if (isNotConfigured(error)) return <NotConfigured />;
    throw error;
  }
  if (!event) notFound();

  return (
    <ShareMemoriesProvider
      slug={event.slug}
      uploadsEnabled={event.uploadsEnabled}
      albumHref={`/${event.slug}/album`}
      frameDetails={frameDetails(event)}
    >
      <main className="flex-1 overflow-x-clip">
        <header className="relative isolate overflow-clip px-5 pb-10 pt-6 text-center sm:pb-14">
          <Floral name="corner" priority sizes="(min-width: 640px) 340px, 52vw" className="absolute -left-[10vw] -top-[8vw] -z-10 w-[52vw] max-w-[340px] opacity-90 sm:-left-12 sm:-top-12" />
          <Floral name="corner" flip="x" priority sizes="(min-width: 640px) 300px, 44vw" className="absolute -right-[12vw] -top-[10vw] -z-10 w-[44vw] max-w-[300px] opacity-80 sm:-right-12 sm:-top-14" />

          <nav className="flex justify-start">
            <Link
              href={`/${event.slug}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/75 px-4 text-sm font-bold text-bb-ink backdrop-blur hover:bg-white"
            >
              <ArrowLeft className="size-4" aria-hidden /> Invitation
            </Link>
          </nav>

          <p className="mt-[clamp(3.5rem,18vw,6rem)] text-[0.78rem] font-bold uppercase tracking-[0.32em] text-bb-slate">
            The wedding album
          </p>
          <h1 className="mt-3 font-wedding text-[clamp(2.4rem,10vw,4rem)] font-medium leading-[1.05]">
            {event.groomName} <span className="font-script font-normal text-bb-soft">&amp;</span> {event.brideName}
          </h1>
          <p className="mt-3 font-wedding text-lg italic text-bb-slate">{eventDateLabel(event)}</p>
          <Floral name="divider" sizes="220px" className="mx-auto mt-5 w-52" />
          <ShareMemoriesButton className="mt-7" />
        </header>

        <section aria-label="Shared photos" className="mx-auto max-w-6xl px-3 pb-20 sm:px-6">
          <WeddingAlbum slug={event.slug} />
        </section>
      </main>
      <WeddingFooter />
    </ShareMemoriesProvider>
  );
}
