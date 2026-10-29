import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { OCCASIONS } from "@/lib/mock-data";
import type { EventCategory } from "@/lib/types";
import { SectionHeading } from "./section-heading";

// Each occasion card previews the personality of its event theme.
const TREATMENTS: Record<EventCategory, { card: string; title: string; kicker: string; body: string; link: string }> = {
  wedding: {
    card: "bg-white border border-line",
    title: "font-serif text-3xl italic text-charcoal",
    kicker: "text-champagne-deep",
    body: "text-muted",
    link: "text-charcoal",
  },
  "annual-dinner": {
    card: "bg-[#161514] text-[#F2EDE3]",
    title: "font-serif text-[1.6rem] font-medium uppercase tracking-[0.08em]",
    kicker: "text-[#C2A56E]",
    body: "text-[#B5AD9F]",
    link: "text-[#C2A56E]",
  },
  birthday: {
    card: "bg-[#FFF1E4] border-2 border-[#2B2340]/8",
    title: "font-fun text-3xl font-extrabold tracking-tight text-[#2B2340]",
    kicker: "text-[#E5574F] font-semibold",
    body: "text-[#5E566F]",
    link: "text-[#E5574F]",
  },
  "special-event": {
    card: "bg-sage-soft",
    title: "font-sans text-2xl font-semibold tracking-tight text-[#1F2321]",
    kicker: "text-sage-deep",
    body: "text-[#555C57]",
    link: "text-[#1F2321]",
  },
};

export function Occasions() {
  return (
    <section id="occasions" aria-labelledby="occasions-title" className="bg-paper">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading id="occasions-title" eyebrow="Occasions" title="Made for the gatherings that matter.">
            Every event gets a guestbook styled to suit it, from candlelit ballrooms to backyard birthdays.
          </SectionHeading>
          <Link href="/themes" className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal hover:text-champagne-deep">
            Compare all themes <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {OCCASIONS.map((occasion) => {
            const t = TREATMENTS[occasion.category];
            return (
              <article key={occasion.category} className={`group flex flex-col overflow-hidden rounded-2xl ${t.card}`}>
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={occasion.image.src}
                    alt={occasion.image.alt}
                    fill
                    sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 92vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className={`text-xs uppercase tracking-[0.18em] ${t.kicker}`}>{occasion.kicker}</p>
                  <h3 className={`mt-3 ${t.title}`}>{occasion.title}</h3>
                  <p className={`mt-3 flex-1 text-[0.95rem] leading-relaxed ${t.body}`}>{occasion.description}</p>
                  <Link
                    href={`/themes/${occasion.category}`}
                    className={`mt-6 inline-flex items-center gap-1.5 text-sm font-medium ${t.link} hover:underline`}
                  >
                    Preview this theme <ArrowUpRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
