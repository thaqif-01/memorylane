import type { Metadata } from "next";
import { Suspense } from "react";
import { OrganiserLogin } from "@/components/wedding/admin/organiser-login";
import { EventLoading } from "@/components/wedding/event-states";
import { coupleNames } from "@/lib/events/format";
import { getPublicEvent } from "@/lib/events/server";

export const metadata: Metadata = {
  title: "Organiser sign in",
  robots: { index: false, follow: false },
};

export default function OrganiserLoginPage({ params }: PageProps<"/[slug]/admin/login">) {
  return (
    <Suspense fallback={<EventLoading label="Opening sign in…" />}>
      <LoginContent params={params} />
    </Suspense>
  );
}

async function LoginContent({ params }: { params: PageProps<"/[slug]/admin/login">["params"] }) {
  const { slug } = await params;
  // The names are a courtesy; sign-in works the same if the lookup fails.
  const event = await getPublicEvent(slug).catch(() => null);
  return <OrganiserLogin slug={slug} couple={event ? coupleNames(event) : null} />;
}
