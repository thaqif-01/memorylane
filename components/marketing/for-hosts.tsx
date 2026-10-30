import Image from "next/image";
import { EvermoryEmblem } from "@/components/layout/logo";
import { Botanical } from "@/components/ui/botanical";
import { ButtonLink } from "@/components/ui/button";
import { SEED_MEMORIES } from "@/lib/mock-data";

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
    <section id="for-hosts" aria-labelledby="for-hosts-title" className="overflow-hidden bg-ivory">
      <div className="mx-auto grid max-w-7xl gap-16 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-32">
        {/* The real dashboard, presented like a page laid on paper with a
            branch tucked behind it. It uses the sample wedding's own data. */}
        <div className="relative lg:col-span-6">
          <Botanical name="leafBranch" className="absolute -left-2 -top-14 w-20 -rotate-[24deg] text-wine/55 sm:left-4" />
          <Botanical name="roseBloom" className="absolute -bottom-8 right-0 w-24 text-wine/50" />
          <div aria-hidden className="relative mx-auto max-w-xl -rotate-1 bg-card p-3 shadow-lift">
            <div className="overflow-hidden border border-line sm:grid sm:grid-cols-[8.5rem_1fr]">
              <div className="hidden flex-col gap-1 bg-burgundy p-4 text-sm text-cream sm:flex">
                <EvermoryEmblem className="mb-4 size-8 text-cream" />
                <span className="rounded-md bg-wine px-3 py-2 font-bold">Overview</span>
                {["Memories", "Event Details", "QR Code", "Settings"].map((item) => (
                  <span key={item} className="px-3 py-2 text-cream/80">
                    {item}
                  </span>
                ))}
              </div>
              <div className="bg-paper p-5">
                <p className="font-serif text-lg italic text-wine">Welcome back, Aisyah</p>
                <p className="mt-1 font-serif text-2xl text-burgundy">Aisyah &amp; Daniel&apos;s Wedding</p>
                <div className="mt-5 grid grid-cols-3 gap-2.5">
                  {[
                    ["Photos", photos],
                    ["Messages", photos],
                    ["Guests", guests],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-md bg-card p-3">
                      <p className="text-xs text-muted">{label}</p>
                      <p className="mt-1 font-serif text-3xl text-burgundy">{value}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-sm font-bold text-burgundy">Recent uploads</p>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {thumbs.map((memory) => (
                    <div key={memory.id} className="relative aspect-square overflow-hidden rounded-sm bg-sand">
                      <Image src={memory.image.src} alt="" fill sizes="100px" className="object-cover" />
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between rounded-md bg-maroon px-4 py-3 text-sm text-cream">
                  <span className="font-bold">Download all memories</span>
                  <span className="text-cream/75">{photos} photos, ZIP</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <p className="font-serif text-lg italic text-wine">For hosts</p>
          <h2 id="for-hosts-title" className="mt-2 font-serif text-[2.2rem] leading-[1.15] sm:text-[2.9rem]">
            Everything the two of you need, in one private place.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            While your guests celebrate, Evermory quietly gathers the day, ready for you when the music stops.
          </p>
          <dl className="mt-10 space-y-5">
            {BENEFITS.map((benefit, i) => (
              <div key={benefit.title} className="grid grid-cols-[2.25rem_1fr] gap-3">
                <dt className="contents">
                  <span aria-hidden className="pt-0.5 font-serif text-lg italic text-wine/70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-bold text-burgundy">{benefit.title}</span>
                </dt>
                <dd className="col-start-2 -mt-2 leading-relaxed text-muted">{benefit.body}</dd>
              </div>
            ))}
          </dl>
          <ButtonLink href="/admin/login" className="mt-10">
            Open the organiser demo
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
