import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/ui/button";
import { previewImages } from "@/lib/image-assets";
import type { ImageAsset } from "@/lib/types";
import { PhoneFrame } from "./device-frames";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

// The guest journey on three phones: real screenshots of the demo's upload
// page, invitation and shared gallery (scripts/capture-previews.mjs).
const PHONES: { image: ImageAsset; label: string; position: string; delay: number }[] = [
  { image: previewImages.upload, label: "Upload", position: "left-0 top-[9%] w-[37%] -rotate-[7deg] z-10", delay: 360 },
  { image: previewImages.gallery, label: "Gallery", position: "right-0 top-[9%] w-[37%] rotate-[7deg] z-10", delay: 420 },
];

/** Deep burgundy hero: headline, two calls to action and the product on three phones. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="overflow-hidden bg-oxblood text-ivory">
      <div className="mx-auto grid max-w-7xl gap-9 px-4 pb-12 pt-8 sm:gap-12 sm:px-8 sm:pb-16 sm:pt-14 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-20 lg:pt-16">
        <div className="lg:col-span-6 xl:col-span-5">
          <p className="hero-in text-[0.74rem] font-semibold uppercase tracking-[0.3em] text-champagne sm:text-[0.78rem]">Digital event guestbook</p>
          <h1
            id="hero-title"
            className="hero-in mt-4 font-serif text-[2.4rem] leading-[1.04] tracking-[-0.01em] text-ivory sm:mt-5 sm:text-[3.6rem] lg:text-[3.9rem] xl:text-[4.4rem]"
            style={delay(80)}
          >
            Every guest. Every moment. <em className="italic text-champagne">One beautiful collection.</em>
          </h1>
          <p className="hero-in mt-4 max-w-md text-[1.05rem] leading-relaxed text-ivory/85 sm:mt-6 sm:text-lg" style={delay(160)}>
            Guests scan one QR code to share photos and wishes. No app. No account.
          </p>
          <div className="hero-in mt-7 grid grid-cols-2 gap-3 sm:mt-9 sm:flex" style={delay(240)}>
            <ButtonLink href="/demo" variant="light" className="sm:h-13 sm:px-7 sm:text-base">
              Explore Demo
            </ButtonLink>
            <ButtonLink href="/#pricing" variant="outlineIvory" className="sm:h-13 sm:px-7 sm:text-base">
              View Packages
            </ButtonLink>
          </div>
        </div>

        <figure className="mx-auto w-full max-w-[25rem] sm:max-w-[30rem] lg:col-span-6 lg:max-w-[34rem] xl:col-span-7 xl:mr-4">
          <div className="relative">
            {PHONES.map((phone) => (
              <div key={phone.label} className={`hero-in absolute ${phone.position}`} style={delay(phone.delay)}>
                <Phone image={phone.image} sizes="(min-width: 1024px) 12.5rem, 37vw" />
              </div>
            ))}
            {/* The invitation in front sets the height of the group. */}
            <div className="hero-in relative z-20 mx-auto w-[45%]" style={delay(300)}>
              <Phone image={previewImages.invitation} sizes="(min-width: 1024px) 15.5rem, 45vw" priority />
            </div>
          </div>
          <figcaption className="mt-5 grid grid-cols-3 text-center text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-champagne sm:text-[0.74rem]">
            <span>Upload</span>
            <span>Invitation</span>
            <span>Gallery</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function Phone({ image, sizes, priority }: { image: ImageAsset; sizes: string; priority?: boolean }) {
  return (
    <div className="rounded-[2.1rem] shadow-[0_28px_50px_-22px_rgb(0_0_0/0.65)] ring-1 ring-ivory/15">
      <PhoneFrame image={image} sizes={sizes} priority={priority} />
    </div>
  );
}
