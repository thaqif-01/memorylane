import Image from "next/image";
import { Monogram } from "@/components/brand/monogram";
import { ButtonLink } from "@/components/ui/button";
import { marketingImages, previewImages } from "@/lib/image-assets";
import { PhoneFrame } from "./device-frames";
import { EventQr } from "./event-qr";

// The whole product in one glance: a celebration photo, the page a guest sees
// after scanning (a real screenshot of the demo), and the printed QR card.
export function Hero() {
  return (
    <section className="overflow-hidden bg-ivory">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-10 sm:px-8 sm:pt-14 lg:grid-cols-12 lg:items-center lg:gap-6 lg:pb-24 lg:pt-16">
        <div className="lg:col-span-5">
          <p className="hero-in text-[0.78rem] font-semibold uppercase tracking-[0.3em] text-rosewood">Digital event guestbook</p>
          <h1
            className="hero-in mt-5 font-serif text-[2.6rem] leading-[1.04] tracking-[-0.01em] sm:text-[3.6rem] lg:text-[3.9rem] xl:text-[4.4rem]"
            style={{ "--d": "80ms" } as React.CSSProperties}
          >
            Every guest. Every moment. <em className="italic text-rosewood">One beautiful collection.</em>
          </h1>
          <p className="hero-in mt-6 max-w-md text-lg leading-relaxed text-muted" style={{ "--d": "160ms" } as React.CSSProperties}>
            Guests scan one QR code to share photos and wishes. No app. No account.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/demo" size="lg" className="hero-in" style={{ "--d": "240ms" } as React.CSSProperties}>
              Explore Demo
            </ButtonLink>
            <ButtonLink href="/#pricing" size="lg" variant="secondary" className="hero-in" style={{ "--d": "300ms" } as React.CSSProperties}>
              View Packages
            </ButtonLink>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg pb-8 lg:col-span-7 lg:max-w-none lg:pb-0 lg:pl-10">
          <div className="relative ml-auto w-[80%] lg:w-[76%]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-paper">
              <Image
                src={marketingImages.hero.src}
                alt={marketingImages.hero.alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 34rem, (min-width: 640px) 26rem, 80vw"
                className="hero-zoom object-cover"
              />
            </div>
          </div>

          <div className="hero-in absolute bottom-0 left-0 w-[40%] max-w-[15.5rem] lg:bottom-8" style={{ "--d": "380ms" } as React.CSSProperties}>
            <PhoneFrame image={previewImages.invitation} sizes="(min-width: 1024px) 15.5rem, 40vw" priority />
          </div>

          {/* The printed table card. The QR code is real and opens the sample event. */}
          <div
            className="hero-in absolute -right-1 bottom-16 w-[28%] max-w-[10.5rem] sm:right-0 lg:-right-2 lg:bottom-4"
            style={{ "--d": "460ms" } as React.CSSProperties}
          >
            <div className="rotate-2 bg-cream p-1.5 shadow-lift">
              <div className="border border-champagne px-2 pb-3 pt-2.5 text-center">
                <Monogram className="mx-auto h-7 w-9 text-burgundy sm:h-8 sm:w-10" />
                <p className="mt-1 font-serif text-[0.7rem] italic leading-tight text-burgundy sm:text-[0.8rem]">Share your memories</p>
                <EventQr className="mx-auto mt-2 w-[76%]" />
                <p className="mt-2 text-[0.5rem] font-semibold uppercase tracking-[0.14em] text-muted sm:text-[0.56rem]">Scan with your camera</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
