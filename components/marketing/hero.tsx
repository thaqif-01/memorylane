import Image from "next/image";
import { EvermoryEmblem } from "@/components/layout/logo";
import { Botanical } from "@/components/ui/botanical";
import { ButtonLink } from "@/components/ui/button";
import { marketingImages } from "@/lib/image-assets";
import { EventQr } from "./event-qr";

// Headline and product promise on the left; on the right, an event photograph
// with the printed QR table card guests actually meet, which explains the
// product at a glance.
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-ivory">
      <Botanical name="leafBranch" className="absolute -left-6 top-24 hidden w-16 -rotate-[18deg] text-sage/60 lg:block" />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-4 pb-20 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-28 lg:pt-20">
        <div className="lg:col-span-6">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-moss">Digital event guestbook</p>
          <h1 className="mt-5 font-serif text-[2.55rem] leading-[1.08] text-forest sm:text-[3.5rem] lg:text-[4rem]">
            Every guest has a moment worth remembering.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink">
            Bring every photo, video and message together in one beautiful place. One QR code. Every guest. Every memory.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/demo" size="lg">
              Explore Demo
            </ButtonLink>
            <ButtonLink href="/#templates" size="lg" variant="secondary">
              View Templates
            </ButtonLink>
          </div>
          <p className="mt-9 max-w-md border-l-2 border-sand pl-4 text-[0.95rem] leading-relaxed text-muted">
            Guests scan a QR code at your event and share straight from their phone browser. No app and no sign-up. You
            keep every memory in a private dashboard.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:col-span-6 lg:max-w-none">
          <div className="relative ml-auto w-[88%] lg:w-[80%]">
            <div aria-hidden className="absolute -inset-3 rounded-t-full border border-sage/70" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-paper">
              <Image
                src={marketingImages.hero.src}
                alt={marketingImages.hero.alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 34rem, (min-width: 640px) 26rem, 80vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* The printed table card guests scan. The QR code is real and opens the sample event. */}
          <div className="absolute -bottom-8 left-0 w-[44%] max-w-[13rem] -rotate-2 bg-card p-2 shadow-lift lg:-bottom-10">
            <div className="border border-sand px-3 pb-4 pt-3.5 text-center">
              <EvermoryEmblem className="mx-auto size-6 text-forest" />
              <p className="mt-1.5 font-serif text-[0.95rem] italic leading-tight text-forest">Share your memories</p>
              <EventQr className="mx-auto mt-3 w-[72%]" />
              <p className="mt-2.5 text-[0.7rem] uppercase tracking-[0.14em] text-muted">Scan with your camera</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
