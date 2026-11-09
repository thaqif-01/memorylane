import { Plus } from "lucide-react";
import { Eyebrow } from "@/components/brand/flourish";
import { POST_EVENT_DAYS } from "@/lib/pricing";

const QUESTIONS = [
  {
    q: "Do guests need to install an app?",
    a: "No. Guests scan your QR code with their phone camera and your event page opens in the browser. There's nothing to download and no account to create.",
  },
  {
    q: "Can guests upload videos?",
    a: "Video uploads are part of the Memories package (clips up to 15 seconds) and the Signature package (up to 30 seconds). Essential is photos only. The online demo shows photo uploads.",
  },
  {
    q: "Can guests see each other's photos?",
    a: "Yes. Everyone at the event can browse the shared gallery. Organisers can hide or delete any upload from the dashboard.",
  },
  {
    q: "Can guests download photos?",
    a: "No. Only the organiser can download original photos, one at a time or everything at once as a ZIP with captions and guest names.",
  },
  {
    q: "How long are memories kept?",
    a: `Your gallery and dashboard stay available for ${POST_EVENT_DAYS} days after the event. Download your ZIP within that time to keep everything.`,
  },
  {
    q: "Can I choose my event design?",
    a: "Yes. Choose Botanical Elegance, Modern Signature or Joyful Moments, then add your names, date, venue, cover photo and welcome message.",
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
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 font-serif text-[1.25rem] leading-snug text-burgundy [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus className="size-5 shrink-0 text-rosewood transition-transform duration-200 group-open:rotate-45" aria-hidden />
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
