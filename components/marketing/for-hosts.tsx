import Image from "next/image";
import { EvermoryEmblem } from "@/components/layout/logo";
import { Botanical } from "@/components/ui/botanical";
import { SEED_MEMORIES } from "@/lib/mock-data";

const FOR_GUESTS = [
  { title: "No application required", body: "Guests open your event in their phone browser." },
  { title: "No registration", body: "No accounts, passwords or sign-up forms." },
  { title: "Photo and video uploads", body: "Straight from the camera roll, or taken on the spot." },
  { title: "Personal captions and messages", body: "A few words with every photo, or a wish on its own." },
];

const FOR_ORGANISERS = [
  { title: "One shared event gallery", body: "Every guest's memories in one place, not scattered across group chats." },
  { title: "Organiser dashboard", body: "Follow uploads as they arrive and remove anything you'd rather not keep." },
  { title: "Download everything as a ZIP", body: "Every photo and message, ready to keep, print or share." },
  { title: "Ready-made event themes", body: "Three templates, styled for weddings, corporate events and celebrations." },
];

function BenefitList({ label, items }: { label: string; items: { title: string; body: string }[] }) {
  return (
    <div>
      <h3 className="font-serif text-xl italic text-moss">{label}</h3>
      <dl className="mt-4 divide-y divide-line border-y border-line">
        {items.map((item) => (
          <div key={item.title} className="py-4">
            <dt className="font-bold text-forest">{item.title}</dt>
            <dd className="mt-1 leading-relaxed text-muted">{item.body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// Benefits, split by who they serve, beside a rendition of the organiser
// dashboard built from the sample event's own data.
export function ForHosts() {
  const photos = SEED_MEMORIES.length;
  const guests = new Set(SEED_MEMORIES.map((m) => m.guestName ?? m.id)).size;
  const thumbs = SEED_MEMORIES.slice(-4);

  return (
    <section id="benefits" aria-labelledby="benefits-title" className="scroll-mt-16 overflow-hidden bg-paper">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-moss">Why Evermory</p>
          <h2 id="benefits-title" className="mt-4 font-serif text-[2.1rem] leading-[1.12] sm:text-[2.7rem]">
            Effortless for guests. Complete for organisers.
          </h2>
        </div>

        <div className="mt-12 grid gap-14 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-7 lg:gap-8">
            <BenefitList label="For your guests" items={FOR_GUESTS} />
            <BenefitList label="For organisers" items={FOR_ORGANISERS} />
          </div>

          {/* The organiser dashboard, laid on the page like a printed proof. */}
          <div className="relative lg:col-span-5">
            <Botanical name="leafBranch" className="absolute -right-2 -top-12 w-14 rotate-[22deg] text-sage" />
            <div aria-hidden className="relative mx-auto max-w-md bg-card p-2.5 shadow-lift">
              <div className="overflow-hidden border border-line">
                <div className="flex items-center gap-2.5 bg-forest px-4 py-3 text-mist">
                  <EvermoryEmblem className="size-6" />
                  <span className="text-sm font-bold">Organiser dashboard</span>
                </div>
                <div className="bg-ivory p-4 sm:p-5">
                  <p className="text-sm text-muted">Aisyah &amp; Daniel&apos;s Wedding</p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {[
                      ["Photos", photos],
                      ["Messages", photos],
                      ["Guests", guests],
                    ].map(([label, value]) => (
                      <div key={label} className="bg-card p-3">
                        <p className="text-xs text-muted">{label}</p>
                        <p className="mt-1 font-serif text-2xl text-forest sm:text-3xl">{value}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-sm font-bold text-forest">Recent uploads</p>
                  <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                    {thumbs.map((memory) => (
                      <div key={memory.id} className="relative aspect-square overflow-hidden bg-paper">
                        <Image src={memory.image.src} alt="" fill sizes="96px" className="object-cover" />
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3 bg-forest px-4 py-3 text-sm text-white">
                    <span className="font-bold">Download all memories</span>
                    <span className="text-mist/80">ZIP</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
