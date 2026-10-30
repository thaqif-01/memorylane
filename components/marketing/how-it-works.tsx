import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { EvermoryEmblem } from "@/components/layout/logo";
import { Botanical } from "@/components/ui/botanical";
import { galleryImages } from "@/lib/image-assets";
import { SEED_MEMORIES } from "@/lib/mock-data";
import { EventQr } from "./event-qr";

// Each step sits opposite the real object a guest meets at that moment: a
// printed table card, a written wish, the album itself. Steps alternate sides
// so the section reads like a page of a wedding magazine, not a card grid.
const STEPS: { numeral: string; title: string; body: string; artefact: ReactNode }[] = [
  {
    numeral: "i.",
    title: "Capture a Moment",
    body: "Guests scan your event QR code and upload photos.",
    artefact: (
      <div className="relative w-64 rotate-2 bg-card p-2 shadow-soft">
        <div className="border border-wine/25 px-6 pb-6 pt-5 text-center">
          <EvermoryEmblem className="mx-auto size-7 text-wine" />
          <p className="mt-2 font-serif text-lg italic text-burgundy">Share your memories</p>
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Aisyah &amp; Daniel</p>
          <EventQr className="mx-auto mt-4 w-28" />
          <p className="mt-3 text-sm text-muted">Scan with your phone camera</p>
        </div>
      </div>
    ),
  },
  {
    numeral: "ii.",
    title: "Add Your Words",
    body: "Guests share captions, wishes and personal messages.",
    artefact: (
      <figure className="relative max-w-sm -rotate-1 bg-card px-8 py-7 shadow-soft">
        <Botanical name="roseBloom" className="absolute -right-5 -top-6 w-14 text-wine/70" />
        <blockquote className="font-serif text-xl italic leading-relaxed text-burgundy">
          &ldquo;Three tiers of pandan and gula melaka. Aisyah, I want the recipe.&rdquo;
        </blockquote>
        <figcaption className="mt-4 text-xs uppercase tracking-[0.18em] text-muted">Sarah &amp; Adam</figcaption>
      </figure>
    ),
  },
  {
    numeral: "iii.",
    title: "Keep Every Memory",
    body: "All shared memories come together in one beautiful album.",
    artefact: (
      <Link href="/event/demo/album" className="group inline-flex flex-col items-center gap-5">
        <span className="flex items-end -space-x-6">
          {[galleryImages.firstDance, galleryImages.ringExchange, galleryImages.goldenHour].map((image, i) => (
            <span
              key={image.src}
              className={`relative overflow-hidden rounded-t-full border-4 border-paper bg-sand ${
                i === 1 ? "z-10 h-36 w-28" : "h-28 w-22"
              }`}
            >
              <Image src={image.src} alt="" fill sizes="112px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
            </span>
          ))}
        </span>
        <span className="text-center">
          <span className="block font-serif text-lg text-burgundy underline-offset-4 group-hover:underline">Open the sample album</span>
          <span className="text-sm text-muted">{SEED_MEMORIES.length} memories from Aisyah &amp; Daniel&apos;s guests</span>
        </span>
      </Link>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className="bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 lg:py-32">
        <div className="mx-auto max-w-2xl text-center">
          <Botanical name="roseSprigDivider" className="mx-auto w-52 text-wine/75" />
          <p className="mt-8 font-serif text-lg italic text-wine">How it works</p>
          <h2 id="how-it-works-title" className="mt-2 font-serif text-[2.2rem] leading-[1.15] sm:text-[2.9rem]">
            From their phones to your keepsake.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            Nothing for guests to install and nothing to learn. A scan, a photo, a few words.
          </p>
        </div>

        <ol className="mt-20 lg:mt-24">
          {STEPS.map((step, index) => {
            const reversed = index % 2 === 1;
            return (
              <Fragment key={step.title}>
                {index > 0 && (
                  <li aria-hidden className="my-14 flex justify-center lg:my-16">
                    <Botanical name="roseBloom" className="w-10 text-wine/70" />
                  </li>
                )}
                <li className="grid items-center gap-10 lg:grid-cols-12">
                  <div className={`lg:col-span-5 ${reversed ? "lg:order-2 lg:col-start-8" : "lg:col-start-2"}`}>
                    <span className="font-serif text-6xl italic leading-none text-wine/70">{step.numeral}</span>
                    <h3 className="mt-4 font-serif text-[1.9rem] leading-tight">{step.title}</h3>
                    <p className="mt-3 max-w-sm text-lg leading-relaxed text-ink">{step.body}</p>
                  </div>
                  <div className={`flex justify-center lg:col-span-5 ${reversed ? "lg:order-1 lg:col-start-2" : "lg:col-start-7"}`}>
                    {step.artefact}
                  </div>
                </li>
              </Fragment>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
