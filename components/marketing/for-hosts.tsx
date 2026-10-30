import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { EvermoryEmblem } from "@/components/layout/logo";
import { SEED_MEMORIES } from "@/lib/mock-data";
import { SectionHeading } from "./section-heading";

const BENEFITS = [
  { title: "Private organiser dashboard", body: "One calm place for the two of you, or your planner, to see everything arrive." },
  { title: "Shared photo collection", body: "Every guest's photos in a single album, instead of scattered across group chats." },
  { title: "Guest photo submissions", body: "Guests add a photo and a few words from their phone, no account needed." },
  { title: "QR code generation", body: "A ready-to-print code for table cards, welcome signs and the back of the menu." },
  { title: "Individual photo downloads", body: "Save any single photo at full size with one tap." },
  { title: "Download all memories", body: "Take everything home as one ZIP, captions and guest names included." },
];

export function ForHosts() {
  // Figures come from the sample wedding, so the preview matches the real demo.
  const photos = SEED_MEMORIES.length;
  const guests = new Set(SEED_MEMORIES.map((m) => m.guestName ?? m.id)).size;
  const thumbs = SEED_MEMORIES.slice(-4);

  return (
    <section id="for-hosts" aria-labelledby="for-hosts-title" className="bg-ivory">
      <div className="mx-auto grid max-w-7xl gap-16 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1fr] lg:items-center lg:py-32">
        <div>
          <SectionHeading id="for-hosts-title" eyebrow="For hosts" title="Everything the two of you need, in one private place.">
            While your guests celebrate, Evermory quietly gathers the day, ready for you when the music stops.
          </SectionHeading>
          <dl className="mt-12 grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {BENEFITS.map((benefit) => (
              <div key={benefit.title} className="border-t border-line pt-4">
                <dt className="font-bold text-burgundy">{benefit.title}</dt>
                <dd className="mt-1.5 leading-relaxed text-muted">{benefit.body}</dd>
              </div>
            ))}
          </dl>
          <ButtonLink href="/admin/login" className="mt-12">
            Open the organiser demo
          </ButtonLink>
        </div>

        {/* A static rendition of the real dashboard, using the sample wedding's data. */}
        <div aria-hidden className="overflow-hidden rounded-2xl bg-paper shadow-lift sm:grid sm:grid-cols-[9rem_1fr]">
          <div className="hidden flex-col gap-1 bg-burgundy p-4 text-sm text-cream sm:flex">
            <EvermoryEmblem className="mb-4 size-8 text-cream" />
            <span className="rounded-md bg-wine px-3 py-2 font-bold">Overview</span>
            {["Memories", "Event Details", "QR Code", "Settings"].map((item) => (
              <span key={item} className="px-3 py-2 text-cream/80">
                {item}
              </span>
            ))}
          </div>
          <div className="p-5 sm:p-6">
            <p className="font-serif text-lg italic text-wine">Welcome back, Aisyah</p>
            <p className="mt-1 font-serif text-2xl text-burgundy">Aisyah &amp; Daniel&apos;s Wedding</p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                ["Photos", photos],
                ["Messages", photos],
                ["Guests", guests],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-card p-3">
                  <p className="text-xs text-muted">{label}</p>
                  <p className="mt-1 font-serif text-3xl text-burgundy">{value}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm font-bold text-burgundy">Recent uploads</p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {thumbs.map((memory) => (
                <div key={memory.id} className="relative aspect-square overflow-hidden rounded-md bg-sand">
                  <Image src={memory.image.src} alt="" fill sizes="110px" className="object-cover" />
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between rounded-lg bg-maroon px-4 py-3 text-sm text-cream">
              <span className="font-bold">Download all memories</span>
              <span className="text-cream/75">{photos} photos, ZIP</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
