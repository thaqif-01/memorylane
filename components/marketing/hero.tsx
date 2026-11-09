import { Camera, Images } from "lucide-react";
import Image from "next/image";
import { Eyebrow } from "@/components/brand/flourish";
import { Monogram } from "@/components/brand/monogram";
import { ButtonLink } from "@/components/ui/button";
import { coverImages, marketingImages } from "@/lib/image-assets";
import { EventQr } from "./event-qr";

const OCCASIONS = ["Weddings", "Engagements", "Birthdays", "Corporate dinners", "Family gatherings", "Anniversaries"];

// Headline and promise on the left. On the right, an arch-framed event photo
// with the guest's phone in front of it (what guests see after scanning) and
// the printed QR table card: the whole product at a glance.
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-burgundy text-ivory">
      <Monogram className="pointer-events-none absolute -left-24 top-10 hidden h-[30rem] w-[36rem] text-ivory/[0.05] lg:block" />

      <div className="relative mx-auto grid max-w-7xl gap-16 px-4 pb-20 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-28 lg:pt-20">
        <div className="lg:col-span-6">
          <Eyebrow tone="light">The digital event guestbook</Eyebrow>
          <h1 className="mt-6 font-serif text-[2.7rem] leading-[1.04] tracking-[-0.01em] text-ivory sm:text-[3.8rem] lg:text-[4.4rem]">
            Every guest has a moment worth <em className="italic text-blush">remembering.</em>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-ivory/85">
            Bring every photo, video and message together in one beautiful place. One QR code. Every guest. Every memory.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/demo" size="lg" variant="light">
              Explore the Demo
            </ButtonLink>
            <ButtonLink href="/#pricing" size="lg" variant="outlineLight">
              View Packages
            </ButtonLink>
          </div>
          <div className="mt-11 border-t border-champagne/25 pt-5">
            <p className="text-[0.78rem] font-semibold uppercase tracking-[0.3em] text-champagne">For every occasion</p>
            <ul className="mt-3 flex flex-wrap gap-x-2 gap-y-1 font-serif text-[1.05rem] italic text-ivory/90">
              {OCCASIONS.map((occasion, i) => (
                <li key={occasion} className="flex items-center gap-2">
                  {occasion}
                  {i < OCCASIONS.length - 1 && <span aria-hidden className="size-1 rounded-full bg-champagne" />}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md pb-6 lg:col-span-6 lg:max-w-none lg:pb-0">
          <div className="relative ml-auto w-[78%] lg:w-[72%]">
            <div aria-hidden className="absolute -inset-3 rounded-t-full border border-champagne/60" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-paper">
              <Image
                src={marketingImages.hero.src}
                alt={marketingImages.hero.alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 30rem, (min-width: 640px) 24rem, 72vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* The guest's phone: the invitation page they land on. */}
          <div
            aria-hidden
            className="absolute -bottom-2 left-0 w-[46%] max-w-[15rem] rounded-[1.9rem] bg-[#1a0306] p-[7px] shadow-lift ring-1 ring-champagne/30 lg:bottom-6"
          >
            <div className="overflow-hidden rounded-[1.5rem] bg-[#f7f4ec]">
              <div className="relative h-20 sm:h-24">
                <Image src={coverImages.wedding.src} alt="" fill sizes="15rem" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#f7f4ec] to-transparent" />
              </div>
              <div className="-mt-6 px-3 pb-4 text-center">
                <div className="relative mx-auto rounded-t-full bg-white px-2 pb-3 pt-5 shadow-soft">
                  <p className="font-serif text-[0.55rem] italic text-[#56695b] sm:text-[0.62rem]">The wedding of</p>
                  <p className="mt-0.5 font-serif text-[0.95rem] leading-tight text-[#3d5244] sm:text-[1.1rem]">
                    Aisyah &amp; Daniel
                  </p>
                  <p className="mt-1 text-[0.5rem] font-semibold text-[#56695b] sm:text-[0.56rem]">24 October 2026</p>
                  <span className="mx-auto mt-2.5 flex h-6 items-center justify-center gap-1 rounded bg-[#3d5244] text-[0.5rem] font-semibold text-white sm:h-7 sm:text-[0.56rem]">
                    <Camera className="size-2.5" /> Upload Your Memory
                  </span>
                  <span className="mx-auto mt-1.5 flex h-6 items-center justify-center gap-1 rounded border border-[#cfb98f] bg-[#f8f2e7] text-[0.5rem] font-semibold text-[#3d5244] sm:h-7 sm:text-[0.56rem]">
                    <Images className="size-2.5" /> View Memories
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* The printed table card. The QR code is real and opens the sample event. */}
          <div className="absolute -right-1 bottom-10 hidden w-[30%] max-w-[10.5rem] rotate-2 bg-cream p-1.5 shadow-lift sm:block lg:-right-4 lg:bottom-0">
            <div className="border border-champagne px-2.5 pb-3 pt-2.5 text-center">
              <Monogram className="mx-auto h-8 w-10 text-burgundy" />
              <p className="mt-1 font-serif text-[0.78rem] italic leading-tight text-burgundy">Share your memories</p>
              <EventQr className="mx-auto mt-2 w-[74%]" />
              <p className="mt-2 text-[0.55rem] font-semibold uppercase tracking-[0.16em] text-muted">Scan with your camera</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
