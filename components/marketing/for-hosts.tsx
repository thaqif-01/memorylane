import { ArrowRight, Download, Images, LayoutDashboard, QrCode } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { galleryImages } from "@/lib/image-assets";
import { SectionHeading } from "./section-heading";

const FEATURES = [
  {
    icon: LayoutDashboard,
    title: "Private organiser dashboard",
    body: "See uploads arrive in real time and keep an eye on how your guests are joining in.",
  },
  {
    icon: Images,
    title: "Photo collection management",
    body: "Read every caption, hide anything off-topic and remove duplicates in a couple of taps.",
  },
  {
    icon: Download,
    title: "Download all memories",
    body: "Take the full collection home as a single ZIP, with captions and guest names included.",
  },
  {
    icon: QrCode,
    title: "Custom event QR codes",
    body: "Print a QR code for every table, place card or welcome sign. Guests are in within seconds.",
  },
];

const THUMBS = [galleryImages.firstDance, galleryImages.ringExchange, galleryImages.goldenHour, galleryImages.littleGuests];

export function ForHosts() {
  return (
    <section id="for-hosts" aria-labelledby="for-hosts-title" className="border-t border-line bg-paper">
      <div className="mx-auto grid max-w-7xl gap-16 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:items-center lg:py-32">
        <div>
          <SectionHeading id="for-hosts-title" eyebrow="For hosts" title="Everything in one calm, private place.">
            While your guests celebrate, MemoryLane quietly gathers the evening for you, ready to revisit when the
            music stops.
          </SectionHeading>
          <ul className="mt-12 grid gap-8 sm:grid-cols-2">
            {FEATURES.map((feature) => (
              <li key={feature.title}>
                <feature.icon className="size-5 text-sage-deep" aria-hidden />
                <h3 className="mt-4 font-medium text-charcoal">{feature.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{feature.body}</p>
              </li>
            ))}
          </ul>
          <ButtonLink href="/admin/login" className="mt-12">
            Open the organiser demo <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>

        {/* A small, static rendition of the real dashboard. */}
        <div aria-hidden className="rounded-3xl border border-line bg-ivory p-4 shadow-lift sm:p-6">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted">Your event</p>
              <p className="mt-1 font-serif text-2xl text-charcoal">Aisyah &amp; Daniel&apos;s Wedding</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1 text-xs font-medium text-sage-deep">
              <span className="size-1.5 rounded-full bg-sage-deep" /> Open
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 py-5">
            {[
              ["Photos", "16"],
              ["Messages", "16"],
              ["Guests", "14"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-line bg-white p-3 sm:p-4">
                <p className="text-xs text-muted">{label}</p>
                <p className="mt-1 font-serif text-3xl text-charcoal">{value}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {THUMBS.map((image) => (
              <div key={image.src} className="relative aspect-square overflow-hidden rounded-lg bg-sand">
                <Image src={image.src} alt="" fill sizes="120px" className="object-cover" />
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between rounded-xl bg-charcoal px-4 py-3 text-sm text-ivory">
            <span className="flex items-center gap-2">
              <Download className="size-4 text-champagne" /> Download all memories
            </span>
            <span className="text-ivory/60">16 photos · ZIP</span>
          </div>
        </div>
      </div>
    </section>
  );
}
