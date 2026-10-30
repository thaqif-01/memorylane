import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { galleryImages } from "@/lib/image-assets";
import { SEED_MEMORIES } from "@/lib/mock-data";
import { EventQr } from "./event-qr";
import { SectionHeading } from "./section-heading";

// The three steps are laid out as one guest's journey down a timeline, each
// with the real object they meet at that step (the QR card, a written wish,
// the album) instead of three identical icon cards.
const STEPS: { title: string; body: string; artefact: ReactNode }[] = [
  {
    title: "Capture a Moment",
    body: "Guests scan your event QR code and upload photos.",
    artefact: (
      <div className="flex w-fit items-center gap-4 rounded-xl border border-line bg-card p-4">
        <EventQr className="w-20 sm:w-24" />
        <div className="text-sm">
          <p className="font-serif text-base text-burgundy">Share your memories</p>
          <p className="mt-1 text-muted">Aisyah &amp; Daniel</p>
          <p className="text-muted">Scan with your phone camera</p>
        </div>
      </div>
    ),
  },
  {
    title: "Add Your Words",
    body: "Guests share captions, wishes and personal messages.",
    artefact: (
      <figure className="max-w-sm rounded-xl border border-line bg-card p-5">
        <blockquote className="font-serif text-lg italic leading-snug text-burgundy">
          &ldquo;Three tiers of pandan and gula melaka. Aisyah, I want the recipe.&rdquo;
        </blockquote>
        <figcaption className="mt-3 text-sm text-muted">Sarah &amp; Adam</figcaption>
      </figure>
    ),
  },
  {
    title: "Keep Every Memory",
    body: "All shared memories come together in one beautiful album.",
    artefact: (
      <Link href="/event/demo/album" className="group flex w-fit items-center gap-5">
        <span className="flex -space-x-5">
          {[galleryImages.firstDance, galleryImages.ringExchange, galleryImages.goldenHour].map((image, i) => (
            <span
              key={image.src}
              className={`relative size-16 overflow-hidden rounded-t-full border-2 border-ivory bg-sand sm:size-20 ${
                i === 1 ? "-translate-y-2" : ""
              }`}
            >
              <Image src={image.src} alt="" fill sizes="80px" className="object-cover" />
            </span>
          ))}
        </span>
        <span className="text-sm">
          <span className="block font-serif text-base text-burgundy group-hover:underline">Open the sample album</span>
          <span className="text-muted">{SEED_MEMORIES.length} memories from Aisyah &amp; Daniel&apos;s guests</span>
        </span>
      </Link>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className="bg-paper">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-32">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading id="how-it-works-title" eyebrow="How it works" title="From their phones to your keepsake.">
            Nothing for guests to install and nothing to learn. A scan, a photo, a few words.
          </SectionHeading>
        </div>

        <ol className="relative space-y-14">
          <span aria-hidden className="absolute bottom-6 left-[1.4rem] top-6 w-px bg-wine/25" />
          {STEPS.map((step, index) => (
            <li key={step.title} className="relative grid grid-cols-[2.8rem_1fr] gap-5 sm:gap-7">
              <span className="relative z-10 flex size-11 items-center justify-center rounded-full border border-wine/40 bg-paper font-serif text-lg italic text-wine">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="pt-1.5">
                <h3 className="font-serif text-[1.6rem] leading-tight">{step.title}</h3>
                <p className="mt-2 text-lg text-ink">{step.body}</p>
                <div className="mt-6">{step.artefact}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
