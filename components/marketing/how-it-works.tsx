import { BookHeart, Camera, PenLine } from "lucide-react";
import { SectionHeading } from "./section-heading";

const STEPS = [
  {
    icon: Camera,
    title: "Capture a Moment",
    body: "Guests scan the QR code on their table and pick a photo straight from their phone or take a new one. No app, no account, no fuss.",
  },
  {
    icon: PenLine,
    title: "Add Your Words",
    body: "A caption, a wish, an inside joke. Each photo arrives with a few words, so you remember not just what happened, but how it felt.",
  },
  {
    icon: BookHeart,
    title: "Keep Every Memory",
    body: "Everything gathers in one shared album as the night unfolds. Afterwards, download the full collection with every caption intact.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className="border-t border-line bg-ivory">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        <SectionHeading id="how-it-works-title" eyebrow="How it works" title="Simple for guests. Precious for you.">
          Three small steps between a phone in someone&apos;s pocket and a memory you&apos;ll keep for decades.
        </SectionHeading>

        <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
          {STEPS.map((step, index) => (
            <li key={step.title} className="border-t border-charcoal/15 pt-8">
              <div className="flex items-center justify-between">
                <span className="font-serif text-5xl italic text-champagne">{String(index + 1).padStart(2, "0")}</span>
                <span className="inline-flex size-11 items-center justify-center rounded-full bg-sage-soft text-sage-deep">
                  <step.icon className="size-5" aria-hidden />
                </span>
              </div>
              <h3 className="mt-6 font-serif text-2xl text-charcoal">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
