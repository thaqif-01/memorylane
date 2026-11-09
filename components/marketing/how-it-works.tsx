import { Camera, Download, ScanLine } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Eyebrow } from "@/components/brand/flourish";
import { SEED_MEMORIES } from "@/lib/mock-data";
import { EventQr } from "./event-qr";

// Three steps, each shown rather than described: a small rendition of what the
// guest or organiser actually sees at that moment.
export function HowItWorks() {
  const photo = SEED_MEMORIES[0];
  const thumbs = SEED_MEMORIES.slice(1, 7);

  const steps: { n: string; title: string; body: string; visual: ReactNode }[] = [
    {
      n: "01",
      title: "Scan the QR code",
      body: "Guests scan the event QR code using their phone camera.",
      visual: (
        <div className="relative mx-auto w-36">
          <div className="rounded-[1.4rem] bg-wine p-[5px]">
            <div className="relative rounded-[1.1rem] bg-[#1c1214] px-5 pb-6 pt-8">
              <div className="relative mx-auto w-[86%] bg-white p-1.5">
                <EventQr />
                {/* Viewfinder corners */}
                {["-left-2 -top-2 border-l-2 border-t-2", "-right-2 -top-2 border-r-2 border-t-2", "-bottom-2 -left-2 border-b-2 border-l-2", "-bottom-2 -right-2 border-b-2 border-r-2"].map((c) => (
                  <span key={c} aria-hidden className={`absolute size-4 border-champagne ${c}`} />
                ))}
              </div>
              <p className="mt-5 flex items-center justify-center gap-1 text-[0.6rem] font-semibold text-ivory/80">
                <ScanLine className="size-3" /> Opening event…
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      n: "02",
      title: "Share a memory",
      body: "Guests upload photographs and leave messages without installing an app or creating an account.",
      visual: (
        <div className="mx-auto w-44 bg-white p-3 text-left shadow-soft">
          <div className="relative aspect-[4/3] overflow-hidden bg-paper">
            <Image src={photo.image.src} alt="" fill sizes="11rem" className="object-cover" />
          </div>
          <p className="mt-2.5 text-[0.55rem] font-semibold uppercase tracking-[0.14em] text-muted">Your name</p>
          <p className="mt-0.5 border-b border-line pb-1 text-[0.72rem] text-ink">{photo.guestName}</p>
          <p className="mt-2 text-[0.55rem] font-semibold uppercase tracking-[0.14em] text-muted">Message</p>
          <p className="mt-0.5 line-clamp-2 border-b border-line pb-1 font-serif text-[0.72rem] italic leading-snug text-ink">
            {photo.caption}
          </p>
          <span className="mt-3 flex h-7 items-center justify-center gap-1 rounded-[2px] bg-burgundy text-[0.6rem] font-semibold text-white">
            <Camera className="size-3" /> Share memory
          </span>
        </div>
      ),
    },
    {
      n: "03",
      title: "Keep every memory",
      body: "Organisers collect, manage and download every memory through one dashboard.",
      visual: (
        <div className="mx-auto w-48 bg-white p-2.5 shadow-soft">
          <div className="grid grid-cols-3 gap-1">
            {thumbs.map((m) => (
              <div key={m.id} className="relative aspect-square overflow-hidden bg-paper">
                <Image src={m.image.src} alt="" fill sizes="4rem" className="object-cover" />
              </div>
            ))}
          </div>
          <span className="mt-2.5 flex h-7 items-center justify-center gap-1.5 rounded-[2px] bg-burgundy text-[0.6rem] font-semibold text-white">
            <Download className="size-3" /> Download all · ZIP
          </span>
        </div>
      ),
    },
  ];

  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-16 bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center">How it works</Eyebrow>
          <h2 id="how-title" className="mt-5 font-serif text-[2.2rem] leading-[1.1] sm:text-[3rem]">
            Three moments. <em className="italic">One keepsake.</em>
          </h2>
        </div>

        <div className="relative mt-14 lg:mt-20">
          {/* Hairline joining the three steps on wider screens */}
          <div aria-hidden className="absolute left-[16%] right-[16%] top-[7.5rem] hidden border-t border-dashed border-champagne md:block" />
        <ol className="relative grid gap-14 md:grid-cols-3 md:gap-8">
          {steps.map((step) => (
            <li key={step.n} className="relative text-center">
              <div className="flex h-60 items-center justify-center">
                <div className="relative">{step.visual}</div>
              </div>
              <p className="mt-6 font-sans text-[2rem] font-semibold leading-none tracking-tight text-rosewood">{step.n}</p>
              <h3 className="mt-3 font-serif text-[1.6rem] leading-tight">{step.title}</h3>
              <p className="mx-auto mt-3 max-w-xs leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
        </div>
      </div>
    </section>
  );
}
