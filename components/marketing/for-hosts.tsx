import { Download, QrCode } from "lucide-react";
import Image from "next/image";
import { Eyebrow } from "@/components/brand/flourish";
import { Monogram } from "@/components/brand/monogram";
import { SEED_MEMORIES } from "@/lib/mock-data";

const FOR_GUESTS = [
  "No app installation",
  "No guest account required",
  "Simple QR code access",
  "Upload photos",
  "Leave captions and messages",
  "Explore the shared gallery",
];

const FOR_ORGANISERS = [
  "Every memory collected in one place",
  "A private organiser dashboard",
  "Manage uploaded memories",
  "Download individual photos",
  "Download all memories as a ZIP",
  "Your own event QR code",
  "Ready-made event themes",
];

function BenefitList({ label, intro, items }: { label: string; intro: string; items: string[] }) {
  return (
    <div>
      <h3 className="font-serif text-[1.7rem] leading-tight">{label}</h3>
      <p className="mt-2 text-muted">{intro}</p>
      <ul className="mt-5 border-t border-line">
        {items.map((item) => (
          <li key={item} className="flex items-baseline gap-3 border-b border-line py-3 text-ink">
            <span aria-hidden className="size-1.5 shrink-0 translate-y-[-2px] rotate-45 bg-champagne" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Benefits split by who they serve, beside a rendition of the organiser
// dashboard built from the sample event's own data.
export function ForHosts() {
  const photos = SEED_MEMORIES.length;
  const guests = new Set(SEED_MEMORIES.map((m) => m.guestName ?? m.id)).size;
  const thumbs = SEED_MEMORIES.slice(-4);

  return (
    <section id="benefits" aria-labelledby="benefits-title" className="scroll-mt-16 overflow-hidden bg-ivory">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <div className="max-w-2xl">
          <Eyebrow>Why Evermory</Eyebrow>
          <h2 id="benefits-title" className="mt-5 font-serif text-[2.2rem] leading-[1.1] sm:text-[3rem]">
            Effortless for guests. <em className="italic">Complete for organisers.</em>
          </h2>
        </div>

        <div className="mt-12 grid gap-14 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          <div className="grid gap-12 sm:grid-cols-2 sm:gap-8 lg:col-span-7">
            <BenefitList label="For guests" intro="Nothing to install, nothing to remember." items={FOR_GUESTS} />
            <BenefitList label="For organisers" intro="Everything in one place, yours to keep." items={FOR_ORGANISERS} />
          </div>

          {/* The organiser dashboard, laid on the page like a printed proof. */}
          <div className="relative lg:col-span-5">
            <div aria-hidden className="relative mx-auto max-w-md bg-cream p-2.5 shadow-lift">
              <div className="overflow-hidden border border-line">
                <div className="flex items-center gap-2.5 bg-burgundy px-4 py-3 text-ivory">
                  <Monogram variant="mark" className="size-6" />
                  <span className="text-sm font-semibold">Organiser dashboard</span>
                </div>
                <div className="bg-ivory p-4 sm:p-5">
                  <p className="font-serif text-lg text-burgundy">Aisyah &amp; Daniel&apos;s Wedding</p>
                  <div className="mt-3 grid grid-cols-3 border-y border-line">
                    {[
                      ["Memories", photos],
                      ["Guests", guests],
                      ["Messages", photos],
                    ].map(([label, value], i) => (
                      <div key={label} className={`py-3 ${i > 0 ? "border-l border-line pl-3" : ""}`}>
                        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
                        <p className="mt-1 font-sans text-2xl font-semibold tabular-nums tracking-tight text-burgundy sm:text-3xl">{value}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted">Recent uploads</p>
                  <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                    {thumbs.map((memory) => (
                      <div key={memory.id} className="relative aspect-square overflow-hidden bg-paper">
                        <Image src={memory.image.src} alt="" fill sizes="96px" className="object-cover" />
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
                    <span className="flex items-center justify-center gap-2 bg-burgundy px-3 py-2.5 text-sm font-semibold text-white">
                      <Download className="size-4" /> Download all memories
                    </span>
                    <span className="flex items-center justify-center gap-1.5 border border-burgundy/40 px-3 text-sm font-semibold text-burgundy">
                      <QrCode className="size-4" /> QR
                    </span>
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
