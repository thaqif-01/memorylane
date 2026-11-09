import { Plus } from "lucide-react";
import { POST_EVENT_DAYS } from "@/lib/pricing";

const QUESTIONS = [
  {
    q: "Do guests need to install an application?",
    a: "No. Guests scan your QR code with their phone camera and your event page opens in the browser. There's nothing to download and no account to create.",
  },
  {
    q: "Can guests upload videos?",
    a: "Yes, with the Memories and Signature packages. Memories allows clips of up to 15 seconds and Signature up to 30 seconds. Essential is for photos only.",
  },
  {
    q: "Can guests see other uploaded photos?",
    a: "Yes. Everyone at the event can browse the shared gallery. Organisers can remove any upload from the dashboard, and Signature adds moderation controls.",
  },
  {
    q: "Who can download the memories?",
    a: "The organiser. From the dashboard you can save single photos or download everything, captions and guest names included, as one ZIP file.",
  },
  {
    q: "How long are photos stored?",
    a: `Your gallery and dashboard stay available for ${POST_EVENT_DAYS} days after the event. Download your ZIP within that time to keep everything.`,
  },
  {
    q: "Can I choose my event design?",
    a: "Yes. Choose Botanical Elegance, Modern Signature or Joyful Moments, then add your own names, date, venue, cover photo and welcome message. Signature includes all three templates.",
  },
  {
    q: "Which events can use Evermory?",
    a: "Weddings and engagements, corporate events and annual dinners, birthdays, family gatherings and reunions, anniversaries and any other celebration.",
  },
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-16 bg-ivory">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:py-28">
        <div className="lg:col-span-4">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-moss">FAQ</p>
          <h2 id="faq-title" className="mt-4 font-serif text-[2.1rem] leading-[1.12] sm:text-[2.7rem]">
            Questions, answered.
          </h2>
        </div>
        <div className="divide-y divide-line border-y border-line lg:col-span-7 lg:col-start-6">
          {QUESTIONS.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 font-serif text-[1.2rem] leading-snug text-forest [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus className="size-5 shrink-0 text-moss transition-transform duration-200 group-open:rotate-45" aria-hidden />
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
