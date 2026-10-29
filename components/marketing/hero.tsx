import { ArrowRight, QrCode } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { brandingImages } from "@/lib/image-assets";

export function Hero() {
  const image = brandingImages.heroReception;
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-28 lg:pt-20">
        <div className="animate-fade-up">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-champagne-deep">The digital guestbook</p>
          <h1 className="mt-6 font-serif text-[2.9rem] leading-[1.02] tracking-tight text-charcoal sm:text-6xl lg:text-[4.6rem]">
            Every guest.
            <br />
            Every moment.
            <br />
            <span className="italic text-ink">One beautiful collection.</span>
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted">
            Your guests take hundreds of photos you never get to see. With MemoryLane they scan a QR code at the
            table, add a photo and a few heartfelt words, and it all comes together in one album you keep.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/event/demo" size="lg">
              Explore the Experience
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/event/demo/album" size="lg" variant="secondary">
              View Sample Album
            </ButtonLink>
          </div>
          <p className="mt-8 flex items-center gap-2.5 text-sm text-muted">
            <QrCode className="size-4 text-sage-deep" aria-hidden />
            No app to download. Guests just scan and share.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-sand shadow-lift">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              preload
              sizes="(min-width: 1024px) 45vw, (min-width: 640px) 28rem, 92vw"
              className="object-cover"
            />
          </div>
          <figure className="absolute -bottom-6 left-4 right-4 rounded-2xl border border-line bg-ivory/95 p-5 shadow-soft backdrop-blur sm:-left-8 sm:right-auto sm:max-w-xs">
            <blockquote className="font-serif text-xl italic leading-snug text-charcoal">
              &ldquo;The sparkler send-off. Blurry, bright and exactly how tonight felt.&rdquo;
            </blockquote>
            <figcaption className="mt-3 text-xs uppercase tracking-[0.18em] text-muted">
              Hafiz · Aisyah &amp; Daniel&apos;s wedding
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
