import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventLoading, isNotConfigured, NotConfigured } from "@/components/wedding/event-states";
import { WeddingInvitation } from "@/components/wedding/wedding-invitation";
import { coupleNames } from "@/lib/events/format";
import { getPublicEvent } from "@/lib/events/server";

// /[slug]: the guest invitation every event's QR code points to. One page for
// every customer; the slug selects the event row in Supabase.

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublicEvent(slug).catch(() => null);
  if (!event) return { title: "Guestbook" };
  return {
    title: { absolute: `${coupleNames(event)} · ${event.eventTitle}` },
    description: `Share your photos and wishes for ${coupleNames(event)}.`,
    robots: { index: false, follow: false },
  };
}

export default function EventPage({ params }: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<EventLoading />}>
      <EventContent params={params} />
    </Suspense>
  );
}

async function EventContent({ params }: { params: PageProps<"/[slug]">["params"] }) {
  const { slug } = await params;
  let event;
  try {
    event = await getPublicEvent(slug);
  } catch (error) {
    if (isNotConfigured(error)) return <NotConfigured />;
    throw error;
  }
  if (!event) notFound();
  return <WeddingInvitation event={event} />;
}
