import { Plus } from "lucide-react";
import { Eyebrow } from "@/components/brand/flourish";
import { ACCESS_BY_PACKAGE } from "@/lib/pricing";

const ACCESS = ACCESS_BY_PACKAGE.map((p) => `${p.name}: ${p.days} days`).join(". ");

const QUESTIONS = [
  {
    q: "Do guests need to install an app?",
    a: "No. Guests scan your QR code with their phone camera and your event page opens in the browser. There's nothing to download and no account to create.",
  },
  {
    q: "Can I request my own custom design?",
    a: "Yes. Customers purchasing Signature can request a personalised guestbook design by sharing their preferred colours, event concept and reference images.",
  },
  {
    q: "Is the custom design included in every package?",
    a: "No. The free custom template is exclusive to the Signature package. Essential and Memories include the three ready-made templates.",
  },
  {
    q: "What is the difference between ready-made and custom templates?",
    a: "Ready-made templates are existing Evermory designs that you can select. A custom template is designed around your own event concept and inspiration, covering your invitation page, upload page and gallery.",
  },
  {
    q: "How long can I access my memories after the event?",
    a: `${ACCESS}. Download your ZIP within that time to keep everything.`,
  },
  {
    q: "Can I download all my event memories?",
    a: "Yes. Organisers can download memories through the organiser dashboard, one at a time or everything at once as a ZIP with captions and guest names.",
  },
  {
    q: "Can guests upload videos?",
    a: "Video uploads are part of the Memories package (clips up to 15 seconds) and the Signature package (up to 30 seconds). Essential is photos only. The online demo shows photo uploads.",
  },
  {
    q: "Can guests download photos?",
    a: "No. Guests can browse the shared gallery, but only the organiser can download original photos.",
  },
  {
    q: "Which events can use Evermory?",
    a: "Weddings and engagements, birthdays, corporate events and annual dinners, family gatherings, anniversaries and any other celebration.",
  },
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-16 bg-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:py-28">
        <div className="lg:col-span-4">
          <Eyebrow>Questions</Eyebrow>
          <h2 id="faq-title" className="mt-5 font-serif text-[2.2rem] leading-[1.1] sm:text-[3rem]">
            Good to <em className="italic">know.</em>
          </h2>
        </div>
        <div className="divide-y divide-line border-y border-line lg:col-span-7 lg:col-start-6">
          {QUESTIONS.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex min-h-16 list-none items-center justify-between gap-4 py-4 font-sans text-[1.1rem] font-semibold leading-snug text-burgundy hover:text-rosewood [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus className="size-5 shrink-0 text-burgundy transition-transform duration-200 group-open:rotate-45" strokeWidth={2.25} aria-hidden />
              </summary>
              <p className="max-w-2xl pb-6 text-[1.02rem] leading-relaxed text-ink">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
