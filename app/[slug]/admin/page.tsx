import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignOutButton } from "@/components/wedding/admin/sign-out-button";
import { WeddingDashboard } from "@/components/wedding/admin/wedding-dashboard";
import { EventLoading, isNotConfigured, NotConfigured } from "@/components/wedding/event-states";
import { Floral } from "@/components/wedding/floral";
import { getOrganiserAccess, listAdminMemories } from "@/lib/events/server";
import { siteUrl } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Organiser dashboard",
  robots: { index: false, follow: false },
};

export default function OrganiserDashboardPage({ params }: PageProps<"/[slug]/admin">) {
  return (
    <Suspense fallback={<EventLoading label="Opening your dashboard…" />}>
      <DashboardContent params={params} />
    </Suspense>
  );
}

async function DashboardContent({ params }: { params: PageProps<"/[slug]/admin">["params"] }) {
  const { slug } = await params;

  let access;
  try {
    // Server-side gate: verified session + organiser link for this event.
    access = await getOrganiserAccess(slug);
  } catch (error) {
    if (isNotConfigured(error)) return <NotConfigured />;
    throw error;
  }

  if (access.status === "signed-out") redirect(`/${slug}/admin/login`);
  if (access.status === "forbidden") {
    // Same message whether the event exists or not, so it reveals nothing.
    return (
      <main className="flex min-h-svh flex-1 flex-col items-center justify-center px-6 text-center">
        <Floral name="rose" sizes="112px" className="w-24" />
        <h1 className="mt-6 font-wedding text-3xl">This dashboard isn&apos;t yours</h1>
        <p className="mt-3 max-w-sm text-bb-slate">
          You&apos;re signed in as <strong className="text-bb-ink">{access.user.email}</strong>, which doesn&apos;t organise this event.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <SignOutButton slug={slug} />
          <Link href={`/${slug}`} className="inline-flex min-h-12 items-center rounded-full px-5 font-bold text-bb-ink underline decoration-bb-soft underline-offset-4">
            Guest page
          </Link>
        </div>
      </main>
    );
  }

  const memories = await listAdminMemories(access.supabase, access.event.id);
  return (
    <WeddingDashboard
      key={access.event.id}
      event={access.event}
      initialMemories={memories}
      guestUrl={`${siteUrl()}/${access.event.slug}`}
      organiserEmail={access.user.email ?? ""}
    />
  );
}
