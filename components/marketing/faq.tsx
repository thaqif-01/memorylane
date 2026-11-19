"use client";

import { Mail } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useState, type ReactNode } from "react";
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
    title: "Getting Started",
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
    title: "Packages & Templates",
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
                `${signature.media.allowance} (${signature.media.suggested?.replace("Suggested allocation: ", "suggested ")}), ${signature.media.video.toLowerCase()}. 100 physical A7 QR cards, a free Custom Design, a free Digital Invitation and priority support. ${signature.accessDays}-day access.`,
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
    title: "Uploading & Gallery",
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
    title: "QR Cards & Delivery",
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
            {QR_CARDS.size} ({QR_CARDS.dimensions}), a good size for event tables. You can also request your own card design to match your event theme.
          </p>
        ),
      },
      { q: "Is delivery included?", a: <p>Delivery is not included in any price. {DELIVERY_NOTE}</p> },
    ],
  },
  {
    title: "Access & Expiry",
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
    title: "Additional Services",
    items: [
      {
        q: "Do you provide digital invitations with RSVP?",
        a: (
          <p>
            Yes. Our Digital Invitation is a personalised invitation with calendar, contacts, countdown, navigation, song, effects, attendance, RSVP / Wish
            and a guest list, and you can request your own design. It&apos;s {rm(getAddOn("invitation-rsvp").price ?? 0)} with {essential.name} or {memories.name}, and included free with {signature.name}.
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
    title: "Booking & Payment",
    items: [
      {
        q: "Does submitting an order request confirm my booking?",
        a: <p>No. Submitting the form sends a booking request. Our team reviews it and contacts you to confirm availability and arrangements before anything is booked.</p>,
      },
      {
        q: "How will I know the final price?",
        a: (
          <p>
            The order summary shows your package and add-on prices. Any delivery fee for printed QR cards is confirmed separately by our team. No payment is taken
            on the website.
          </p>
        ),
      },
    ],
  },
];

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z]+/g, "-").replace(/-$/, "");
}

/** One question: a full-width button that opens its answer with a smooth height change. */
function FaqItem({ item }: { item: Faq }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={`rounded-2xl border transition-colors duration-300 ${open ? "border-champagne bg-card" : "border-line bg-cream hover:border-champagne"}`}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-answer`}
          id={`${id}-question`}
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-16 w-full items-center justify-between gap-5 rounded-2xl px-5 py-4 text-left text-[1.06rem] font-semibold leading-snug text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy sm:px-6 sm:text-[1.12rem]"
        >
          {item.q}
          <span
            aria-hidden
            className={`relative inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${open ? "border-burgundy bg-burgundy text-ivory" : "border-burgundy/30 text-burgundy"}`}
          >
            <span className="absolute h-[1.5px] w-3.5 rounded-full bg-current" />
            <span className={`absolute h-3.5 w-[1.5px] rounded-full bg-current transition-transform duration-300 ${open ? "scale-y-0" : ""}`} />
          </span>
        </button>
      </h3>
      <div
        id={`${id}-answer`}
        role="region"
        aria-labelledby={`${id}-question`}
        className={`grid transition-[grid-template-rows] duration-400 ease-[var(--ease-soft)] motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden" inert={!open}>
          <div className="max-w-2xl px-5 pb-6 text-[1.03rem] leading-[1.7] text-ink/90 sm:px-6 [&_a]:font-semibold [&_a]:text-burgundy [&_a]:underline [&_a]:underline-offset-4 [&_dt]:text-burgundy">
            {item.a}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Lights the category the reader is looking at: the last one whose heading has passed a third of the way down the screen. */
function useActiveGroup(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);
  return active;
}

const GROUP_IDS = GROUPS.map((g) => `faq-${slug(g.title)}`);

function ContactCard({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-[1.6rem] bg-burgundy p-7 text-ivory sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-9 ${className}`}>
      <div>
      <p className="font-serif text-[1.6rem] leading-tight">
        Still have <em className="font-normal italic text-champagne">questions?</em>
      </p>
      <p className="mt-2 text-[1rem] leading-relaxed text-ivory/85">Send us an email and we&apos;ll be happy to help.</p>
      </div>
      <a
        href={`mailto:${SITE.contact.email}`}
        className="mt-5 inline-flex min-h-12 shrink-0 items-center gap-2.5 rounded-[3px] bg-ivory px-5 sm:mt-0 font-semibold text-burgundy transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-cream"
      >
        <Mail className="size-4" strokeWidth={1.75} aria-hidden />
        {SITE.contact.email}
      </a>
    </div>
  );
}

/**
 * The FAQ page: a sticky column with the heading, the categories and the
 * contact card, beside the questions grouped by category. On phones the
 * categories become a row of chips above the questions.
 */
export function FaqPage() {
  const active = useActiveGroup(GROUP_IDS);
  const total = GROUPS.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-24 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[19rem_1fr] lg:gap-16 lg:pb-32 lg:pt-20">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <p className="inline-flex items-center gap-2.5 rounded-full border border-burgundy/25 bg-cream px-4 py-1.5 text-[0.85rem] font-bold uppercase tracking-[0.18em] text-burgundy">
          <span aria-hidden className="size-1.5 rounded-full bg-rosewood" />
          FAQ
        </p>
        <h1 className="mt-5 font-serif text-[2.8rem] leading-[1.02] tracking-[-0.01em] sm:text-[3.4rem]">
          Questions, <em className="block font-normal italic text-rosewood">answered.</em>
        </h1>
        <p className="mt-4 text-[1.08rem] leading-relaxed text-muted">Everything you need to know before creating your Evermory experience.</p>

        <nav aria-label="FAQ categories" className="mt-7">
          <p className="mb-3 text-[0.95rem] font-semibold text-ink">
            {GROUPS.length} topics · {total} questions
          </p>
          <ul className="flex flex-wrap gap-2 lg:block lg:space-y-1">
            {GROUPS.map((g, i) => {
              const id = GROUP_IDS[i];
              const on = active === id;
              return (
                <li key={g.title}>
                  <a
                    href={`#${id}`}
                    aria-current={on ? "true" : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-full border px-4 text-[0.95rem] transition-colors duration-300 lg:min-h-10 lg:rounded-xl lg:border-transparent lg:px-3 ${
                      on ? "border-burgundy bg-burgundy text-ivory lg:bg-burgundy" : "border-line bg-cream text-ink hover:border-burgundy/40 lg:bg-transparent lg:hover:bg-cream"
                    }`}
                  >
                    <span className={`hidden font-serif text-[0.95rem] italic tabular-nums lg:inline ${on ? "text-champagne" : "text-rosewood"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-medium">{g.title}</span>
                    <span className={`ml-auto hidden text-[0.85rem] tabular-nums lg:inline ${on ? "text-ivory/75" : "text-muted"}`}>{g.items.length}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <p className="mt-8 flex items-start gap-2.5 border-t border-line pt-6 text-[0.98rem] leading-relaxed text-muted">
          <Mail className="mt-1 size-4 shrink-0 text-rosewood" strokeWidth={1.75} aria-hidden />
          <span>
            Can&apos;t find your answer? Email{" "}
            <a href={`mailto:${SITE.contact.email}`} className="font-semibold text-burgundy underline underline-offset-4">
              {SITE.contact.email}
            </a>
          </span>
        </p>
      </aside>

      <div className="space-y-14">
        {GROUPS.map((group, i) => (
          <section key={group.title} id={GROUP_IDS[i]} aria-labelledby={`${GROUP_IDS[i]}-title`} className="scroll-mt-28">
            <div className="mb-5 flex items-baseline gap-4 border-b border-line pb-4">
              <span className="font-serif text-[1.3rem] italic tabular-nums text-rosewood">{String(i + 1).padStart(2, "0")}</span>
              <h2 id={`${GROUP_IDS[i]}-title`} className="font-serif text-[1.85rem] leading-tight sm:text-[2.1rem]">
                {group.title}
              </h2>
            </div>
            <div className="space-y-3">
              {group.items.map((item) => (
                <FaqItem key={item.q} item={item} />
              ))}
            </div>
          </section>
        ))}
        <ContactCard />
      </div>
    </div>
  );
}
