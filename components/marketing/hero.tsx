import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { previewImages } from "@/lib/image-assets";
import type { ImageAsset } from "@/lib/types";
import { PhoneFrame } from "./device-frames";

const vars = (v: Record<string, string>) => v as CSSProperties;

// The guest journey on three phones: real screenshots of the demo's upload
// page, invitation and shared gallery (scripts/capture-previews.mjs).
const PHONES: { image: ImageAsset; label: string; position: string; delay: number; float: string }[] = [
  { image: previewImages.upload, label: "Upload", position: "left-0 top-[11%] w-[36%] -rotate-[7deg] z-10", delay: 520, float: "-2.5s" },
  { image: previewImages.gallery, label: "Gallery", position: "right-0 top-[11%] w-[36%] rotate-[7deg] z-10", delay: 600, float: "-5s" },
];

/** One line of the headline, rising out of its own mask. */
function Line({ children, delay, className = "" }: { children: ReactNode; delay: number; className?: string }) {
  return (
    <span className={`line-reveal ${className}`}>
      <span style={vars({ "--d": `${delay}ms` })}>{children}</span>
    </span>
  );
}

/** Four-point sparkle. */
function Sparkle({ className, delay, duration = "3.8s" }: { className: string; delay: string; duration?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={`absolute ${className}`}>
      <path className="twinkle" style={vars({ "--d": delay, "--t": duration })} d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0 Z" fill="currentColor" />
    </svg>
  );
}

/**
 * Deep burgundy hero, set like the opening spread of a campaign: a staggered
 * three-part headline whose last line is set apart in champagne italic with a
 * hand-drawn flourish, the promise and two actions beneath a fine rule, and
 * the product on three phones inside a champagne arch.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-oxblood text-ivory">
      {/* A faint arch of light behind the phones. */}
      <div aria-hidden className="pointer-events-none absolute -right-40 top-[-20%] hidden size-[52rem] rounded-full bg-[radial-gradient(closest-side,rgb(197_170_133/0.13),transparent)] lg:block" />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-9 sm:px-8 sm:pb-16 sm:pt-14 lg:grid-cols-12 lg:items-center lg:gap-6 lg:pb-20 lg:pt-14">
        <div className="lg:col-span-6 xl:col-span-6">
          <p className="hero-in flex items-center gap-3 text-[0.95rem] text-champagne sm:text-base">
            <span aria-hidden className="h-px w-8 bg-champagne/70" />
            <span className="font-serif italic">The digital event guestbook</span>
          </p>

          <h1 id="hero-title" className="mt-5 font-serif text-[2.7rem] leading-[1.02] tracking-[-0.015em] text-ivory sm:mt-6 sm:text-[3.9rem] lg:text-[3.6rem] xl:text-[4.15rem]">
            <Line delay={80}>Every guest.</Line>
            <Line delay={200} className="pl-[0.9em] sm:pl-[1.1em]">
              Every moment.
            </Line>
            <span className="relative mt-2 block sm:mt-3">
              <Line delay={340} className="text-[1.08em] font-normal italic leading-[1.02] text-champagne">
                One beautiful
              </Line>
              <Line delay={460} className="text-[1.08em] font-normal italic leading-[1.02] text-champagne">
                collection.
              </Line>
              {/* A flourish drawn under "collection." */}
              <svg aria-hidden viewBox="0 0 320 34" fill="none" className="mt-1 h-[0.42em] w-[4.6em] text-champagne/80 sm:mt-0">
                <path
                  className="draw-stroke"
                  pathLength={1}
                  style={vars({ "--d": "900ms" })}
                  d="M4 22 C60 6 120 4 170 14 S260 30 316 8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <div className="hero-in mt-7 max-w-[30rem] sm:mt-9" style={vars({ "--d": "620ms" })}>
            <p className="text-[1.1rem] leading-relaxed text-ivory/90 sm:text-[1.2rem]">Guests scan one QR code to share their photos and wishes.</p>
            <p className="mt-2 flex items-center gap-3 text-[0.98rem] text-champagne">
              <span>No app.</span>
              <span aria-hidden className="size-1 rounded-full bg-champagne/70" />
              <span>No account.</span>
              <span aria-hidden className="size-1 rounded-full bg-champagne/70" />
              <span>Just memories.</span>
            </p>
          </div>

          <div className="hero-in mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 sm:mt-10" style={vars({ "--d": "740ms" })}>
            <ButtonLink href="/demo" variant="light" size="lg" className="group px-6 shadow-[0_14px_30px_-16px_rgb(0_0_0/0.6)] transition-[background-color,transform] hover:-translate-y-0.5 sm:px-7">
              Explore the Demo
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
            </ButtonLink>
            <Link href="/#pricing" className="link-sweep inline-flex min-h-11 items-center text-[1.02rem] font-semibold text-ivory">
              View packages
            </Link>
          </div>
        </div>

        <figure className="relative mx-auto w-full max-w-[22rem] sm:max-w-[30rem] lg:col-span-6 lg:max-w-[33rem] xl:col-span-6">
          {/* Champagne arch framing the phones, like an invitation window. */}
          <div aria-hidden className="hero-in absolute inset-x-[9%] bottom-[12%] top-[-4%] rounded-t-full border border-champagne/35 [mask-image:linear-gradient(to_bottom,black_45%,transparent_100%)]" style={vars({ "--d": "300ms" })}>
            <div className="absolute inset-[10px] rounded-t-full border border-champagne/15" />
          </div>
          <Sparkle className="left-[3%] top-[2%] size-4 text-champagne" delay="0s" />
          <Sparkle className="right-[6%] top-[-2%] size-3 text-blush" delay="1.4s" duration="4.4s" />
          <Sparkle className="-right-1 top-[46%] size-5 text-champagne" delay="2.2s" />
          <Sparkle className="left-[-2%] top-[58%] size-3 text-champagne/80" delay="0.8s" duration="4.8s" />

          <div className="relative">
            {PHONES.map((phone) => (
              <div key={phone.label} className={`hero-in absolute ${phone.position}`} style={vars({ "--d": `${phone.delay}ms` })}>
                <div className="float-soft" style={vars({ "--d": phone.float, "--t": "8s" })}>
                  <Phone image={phone.image} sizes="(min-width: 1024px) 12rem, 36vw" />
                </div>
              </div>
            ))}
            {/* The invitation in front sets the height of the group. */}
            <div className="hero-in relative z-20 mx-auto w-[45%]" style={vars({ "--d": "420ms" })}>
              <div className="float-soft" style={vars({ "--t": "7s" })}>
                <Phone image={previewImages.invitation} sizes="(min-width: 1024px) 15rem, 45vw" priority />
              </div>
            </div>
          </div>
          <figcaption className="relative mt-6 grid grid-cols-3 text-center font-serif text-[1rem] italic text-champagne sm:text-[1.1rem]">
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
    <div className="rounded-[2.1rem] shadow-[0_30px_55px_-22px_rgb(0_0_0/0.7)] ring-1 ring-ivory/15">
      <PhoneFrame image={image} sizes={sizes} priority={priority} />
    </div>
  );
}
