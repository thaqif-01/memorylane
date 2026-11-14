"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { DELIVERY_NOTE, getAddOn, QR_CARDS } from "@/lib/add-ons";
import { MAX_PHOTOS_PER_SUBMISSION } from "@/lib/events/limits";
import { PACKAGES, rm } from "@/lib/pricing";
import { SITE } from "@/lib/site-config";

// Frequently asked questions. Every answer describes what the product does
// today (lib/pricing.ts, lib/add-ons.ts, the guest pages and the organiser
// dashboard); prices and allowances are read from the same configuration as
// the pricing cards so they cannot drift apart.

const qr = getAddOn("qr-cards");
const design = getAddOn("custom-design");
const [essential, memories, signature] = PACKAGES;

interface Faq {
  q: string;
  a: ReactNode;
}

const GROUPS: { title: string; items: Faq[] }[] = [
  {
    title: "Getting started",
    items: [
      {
        q: "What is Evermory?",
        a: (
          <p>
            Evermory is a digital event guestbook. Guests scan one QR code at your event and share their photos and a message in a shared online album, with short
            videos where your package supports them. You keep the whole collection afterwards.
          </p>
        ),
      },
      {
        q: "How does Evermory work?",
        a: (
          <ol className="list-decimal space-y-1 pl-5">
            <li>You choose a package, a template and a color palette, and send a booking request.</li>
            <li>Our team confirms the details and prepares your event guestbook.</li>
            <li>On the day, guests scan your event QR code.</li>
            <li>They upload photos and leave messages from their phone.</li>
            <li>You view, manage and download the shared collection from your organiser dashboard.</li>
          </ol>
        ),
      },
      { q: "Do guests need to download an app?", a: <p>No. Guests open your event guestbook in their phone&apos;s web browser after scanning the QR code.</p> },
      {
        q: "Do guests need to create an account?",
        a: <p>No. Guests don&apos;t sign up or log in. They choose a photo, write a few words to go with it and can add their name.</p>,
      },
    ],
  },
  {
    title: "Packages & templates",
    items: [
      {
        q: "What is the difference between Essential, Memories and Signature?",
        a: (
          <dl className="space-y-3">
            {[
              [essential, `${essential.media.allowance}, photos only. Digital event QR code. ${essential.accessDays}-day access after the event.`],
              [
                memories,
                `${memories.media.allowance} (${memories.media.suggested?.replace("Suggested allocation: ", "suggested ")}), ${memories.media.video.toLowerCase()}. 100 physical A7 QR cards included. ${memories.accessDays}-day access.`,
              ],
              [
                signature,
                `${signature.media.allowance} (${signature.media.suggested?.replace("Suggested allocation: ", "suggested ")}), ${signature.media.video.toLowerCase()}. 100 physical A7 QR cards, a free Custom Design, free Digital Invitation & RSVP and priority support. ${signature.accessDays}-day access.`,
              ],
            ].map(([pkg, text]) => (
              <div key={(pkg as (typeof PACKAGES)[number]).id}>
                <dt className="font-semibold text-burgundy">
                  {(pkg as (typeof PACKAGES)[number]).name}, {rm((pkg as (typeof PACKAGES)[number]).price)}
                </dt>
                <dd>{text as string}</dd>
              </div>
            ))}
          </dl>
        ),
      },
      {
        q: "Can I choose the design and colors?",
        a: (
          <p>
            Yes. Choose one of three templates (Botanical, Modern or Joyful) and one of its five color palettes. Your invitation, upload page and gallery all use
            the same design. <Link href="/themes">Preview the templates</Link>.
          </p>
        ),
      },
      { q: "Can I use any template for any occasion?", a: <p>Yes. Every template is designed for weddings and every other kind of celebration, from birthdays to annual dinners.</p> },
      {
        q: "Can I request a custom design?",
        a: (
          <p>
            Yes. Custom Design is {rm(design.price ?? 0)} with Essential or Memories, and one standard custom design is included free with Signature. It includes
            up to two reasonable revision rounds.
          </p>
        ),
      },
    ],
  },
  {
    title: "Uploading & gallery",
    items: [
      {
        q: "Can guests upload photos and videos?",
        a: (
          <p>
            Guests upload JPG, PNG or WebP photos, up to {MAX_PHOTOS_PER_SUBMISSION} at a time, with a short message and, if they like, their name. {essential.name} is
            photo-only. {memories.name} ({memories.media.video.toLowerCase()}) and {signature.name} ({signature.media.video.toLowerCase()}) include short video
            uploads; video uploading is still being finished, so our team will confirm video support for your event when we review your booking.
          </p>
        ),
      },
      {
        q: "Can guests see photos uploaded by other guests?",
        a: (
          <p>
            Yes. Every memory guests share appears in the event&apos;s shared gallery. As the organiser you can remove any memory from the gallery at any time from
            your dashboard.
          </p>
        ),
      },
      { q: "Can guests download the photos?", a: <p>No. Guests can view the gallery, but photo downloads are reserved for the organiser.</p> },
      {
        q: "How can the organiser download the photos?",
        a: <p>From your organiser dashboard, download photos one at a time or download everything together as a single ZIP file.</p>,
      },
    ],
  },
  {
    title: "QR cards & delivery",
    items: [
      {
        q: "Are physical QR cards provided?",
        a: (
          <p>
            {memories.name} and {signature.name} include {QR_CARDS.quantity} physical {QR_CARDS.size} QR cards. {essential.name} includes your digital event QR
            code, and you can add {QR_CARDS.quantity} physical {QR_CARDS.size} cards for {rm(qr.price ?? 0)}.
          </p>
        ),
      },
      {
        q: "What is the physical QR card size?",
        a: (
          <p>
            {QR_CARDS.size} ({QR_CARDS.dimensions}), a good size for event tables. We recommend {QR_CARDS.stock.replace(" recommended", "")}.
          </p>
        ),
      },
      { q: "Is delivery included?", a: <p>Delivery is not included in any price. {DELIVERY_NOTE} The fee depends on your event location.</p> },
    ],
  },
  {
    title: "Access & expiry",
    items: [
      {
        q: "How long can we access our event memories?",
        a: (
          <ul className="space-y-1">
            {PACKAGES.map((p) => (
              <li key={p.id}>
                <span className="font-semibold text-burgundy">{p.name}:</span> {p.accessDays} days after the event
              </li>
            ))}
          </ul>
        ),
      },
      {
        q: "Can I download everything before access expires?",
        a: (
          <p>
            Yes. During your access period you can download individual photos or the whole collection as a ZIP file from your organiser dashboard. Please download
            your memories before the access period ends.
          </p>
        ),
      },
    ],
  },
  {
    title: "Additional services",
    items: [
      {
        q: "What is the Audio Guestbook?",
        a: (
          <p>
            A physical telephone guestbook: guests pick up the phone and record a voice message for you, and you receive the recordings as digital audio files.
            It&apos;s available on enquiry with every package; our team confirms availability, location and price with you.
          </p>
        ),
      },
      {
        q: "Do you provide digital invitations and RSVP?",
        a: (
          <p>
            Yes. Digital Invitation &amp; RSVP gives you a personalised invitation with your date, time and venue, a shareable link, an RSVP form and an
            attendance summary. It&apos;s included free with {signature.name} and available on enquiry with {essential.name} and {memories.name}.
          </p>
        ),
      },
      {
        q: "Can I request something not listed in the packages?",
        a: (
          <p>
            Yes, ask us. Email <a href={`mailto:${SITE.contact.email}`}>{SITE.contact.email}</a> and tell us what you have in mind.
          </p>
        ),
      },
    ],
  },
  {
    title: "Booking & payment",
    items: [
      {
        q: "Does submitting an order request confirm my booking?",
        a: <p>No. Submitting the form sends a booking request. Our team reviews it and contacts you to confirm availability and arrangements before anything is booked.</p>,
      },
      {
        q: "How will I know the final price?",
        a: (
          <p>
            The order summary shows the fixed package and add-on prices. Enquiry-based services and any delivery fee are confirmed separately by our team. No payment
            is taken on the website.
          </p>
        ),
      },
    ],
  },
];

function FaqItem({ item }: { item: Faq }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-b border-line">
      <h4>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-answer`}
          id={`${id}-question`}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-start justify-between gap-6 py-5 text-left font-serif text-[1.2rem] leading-snug text-burgundy sm:text-[1.3rem]"
        >
          {item.q}
          <span aria-hidden className="relative mt-2 size-3.5 shrink-0">
            <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-burgundy" />
            <span className={`absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-burgundy transition-transform duration-300 ${open ? "scale-y-0" : ""}`} />
          </span>
        </button>
      </h4>
      <div
        id={`${id}-answer`}
        role="region"
        aria-labelledby={`${id}-question`}
        className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden" inert={!open}>
          <div className="max-w-2xl pb-6 leading-relaxed text-ink [&_a]:font-semibold [&_a]:text-burgundy [&_a]:underline [&_a]:underline-offset-4">{item.a}</div>
        </div>
      </div>
    </div>
  );
}

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-16 bg-cream">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-8 lg:grid-cols-[17rem_1fr] lg:gap-20 lg:py-28">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 id="faq-title" className="font-serif text-[2.3rem] leading-[1.06] sm:text-[3rem]">
            Questions, answered
          </h2>
          <p className="mt-4 text-muted">
            Something else? Email{" "}
            <a href={`mailto:${SITE.contact.email}`} className="font-semibold text-burgundy underline underline-offset-4">
              {SITE.contact.email}
            </a>
            .
          </p>
          <nav aria-label="Question topics" className="mt-8 hidden lg:block">
            <ul className="space-y-1.5 border-l border-line">
              {GROUPS.map((g) => (
                <li key={g.title}>
                  <a href={`#faq-${slug(g.title)}`} className="-ml-px block border-l border-transparent py-1 pl-4 text-ink hover:border-burgundy hover:text-burgundy">
                    {g.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="space-y-12">
          {GROUPS.map((group) => (
            <div key={group.title} id={`faq-${slug(group.title)}`} className="scroll-mt-24">
              <h3 className="border-b border-burgundy/30 pb-3 text-sm font-semibold text-rosewood">{group.title}</h3>
              {group.items.map((item) => (
                <FaqItem key={item.q} item={item} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z]+/g, "-").replace(/-$/, "");
}
