"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { BirthdayScene, CorporateScene, FamilyScene, WeddingScene } from "./occasion-scenes";

// Four occasions as a swipeable slider: cards snap into place on touch and
// trackpads, with arrow buttons and a segmented indicator for mouse and
// keyboard. Each card carries an animated event scene
// (occasion-scenes.tsx) and opens a template preview filled with that kind of
// sample event. Every template suits every occasion.
const OCCASIONS: { title: string; note: string; tint: string; Art: ComponentType; href: string }[] = [
  { title: "Weddings & Engagements", note: "From the akad to the last dance.", tint: "#F3E3DA", Art: WeddingScene, href: "/themes/botanical?sample=wedding" },
  { title: "Birthdays", note: "Big numbers, bigger smiles.", tint: "#F6EAD8", Art: BirthdayScene, href: "/themes/joyful?sample=birthday" },
  { title: "Corporate Events & Annual Dinners", note: "Award nights, launches and annual dinners.", tint: "#EFE6E4", Art: CorporateScene, href: "/themes/modern?sample=corporate" },
  { title: "Family Gatherings", note: "Reunions, open houses and anniversaries.", tint: "#E8EDE5", Art: FamilyScene, href: "/themes/botanical?sample=family" },
];

export function Occasions() {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  // Follow the scroll position to light the right segment and disable the arrows at the ends.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const cards = [...el.children] as HTMLElement[];
      const left = el.scrollLeft;
      let nearest = 0;
      cards.forEach((card, i) => {
        if (Math.abs(card.offsetLeft - el.offsetLeft - left) < Math.abs(cards[nearest].offsetLeft - el.offsetLeft - left)) nearest = i;
      });
      const end = left + el.clientWidth >= el.scrollWidth - 4;
      // On wide screens the last cards share the final position: mark the last one.
      setActive(end ? cards.length - 1 : nearest);
      setAtStart(left <= 4);
      setAtEnd(end);
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const goTo = (index: number) => {
    const el = track.current;
    const card = el?.children[Math.max(0, Math.min(OCCASIONS.length - 1, index))] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  const arrow =
    "inline-flex size-12 items-center justify-center rounded-full border border-burgundy/35 bg-cream text-burgundy transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:bg-burgundy hover:text-ivory disabled:pointer-events-none disabled:opacity-30";

  return (
    <section id="occasions" aria-labelledby="occasions-title" aria-roledescription="carousel" className="scroll-mt-16 overflow-hidden bg-ivory">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div data-reveal>
            <p className="flex items-center gap-3 text-[1rem] text-rosewood">
              <span aria-hidden className="h-px w-8 bg-rosewood/60" />
              <span className="font-serif italic">For every occasion</span>
            </p>
            <h2 id="occasions-title" className="mt-4 font-serif text-[2.6rem] leading-[1.02] tracking-[-0.01em] sm:text-[3.6rem]">
              One guestbook.
              <span className="mt-1 block pl-[1.1em] font-normal italic text-rosewood">Every celebration.</span>
            </h2>
            <p className="mt-5 max-w-lg text-[1.08rem] leading-relaxed text-muted">
              Weddings, birthdays, annual dinners and family days. Every template suits every occasion.
            </p>
          </div>
          <div className="hidden items-center gap-4 sm:flex">
            <p className="font-serif text-[1.05rem] tabular-nums text-muted" aria-live="polite">
              <span className="text-burgundy">{String(active + 1).padStart(2, "0")}</span> / {String(OCCASIONS.length).padStart(2, "0")}
            </p>
            <button type="button" onClick={() => goTo(active - 1)} disabled={atStart} className={arrow} aria-label="Previous occasion">
              <ArrowLeft className="size-5" strokeWidth={1.5} aria-hidden />
            </button>
            <button type="button" onClick={() => goTo(active + 1)} disabled={atEnd} className={arrow} aria-label="Next occasion">
              <ArrowRight className="size-5" strokeWidth={1.5} aria-hidden />
            </button>
          </div>
        </div>

        <ul
          ref={track}
          className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto scroll-smooth px-5 pb-4 pt-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:gap-6 sm:px-8 lg:mt-14 [&::-webkit-scrollbar]:hidden"
        >
          {OCCASIONS.map((o, i) => (
            <li
              key={o.title}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${OCCASIONS.length}: ${o.title}`}
              className="w-[84%] shrink-0 snap-start sm:w-[46%] lg:w-[31.5%]"
            >
              <Link
                href={o.href}
                className="group flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-line bg-cream transition-[transform,box-shadow] duration-500 ease-[var(--ease-soft)] hover:-translate-y-1.5 hover:shadow-[0_26px_50px_-30px_rgb(68_5_18/0.45)]"
              >
                <div className="cv-auto-ratio relative m-2.5 aspect-[5/4] overflow-hidden rounded-[1.2rem]" style={{ background: o.tint }}>
                  <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-soft)] group-hover:scale-[1.03]">
                    <o.Art />
                  </div>
                </div>
                <div className="flex flex-1 flex-col px-6 pb-6 pt-3">
                  <p className="font-serif text-[1rem] italic text-rosewood">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-1 font-serif text-[1.55rem] leading-[1.15] text-burgundy">{o.title}</h3>
                  <p className="mt-2 text-[1rem] leading-relaxed text-muted">{o.note}</p>
                  <p className="mt-auto flex items-center gap-1.5 pt-5 text-[0.95rem] font-semibold text-burgundy">
                    See a sample
                    <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.75} aria-hidden />
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mx-auto mt-6 flex max-w-xs items-center gap-1.5" role="group" aria-label="Choose an occasion">
          {OCCASIONS.map((o, i) => (
            <button key={o.title} type="button" onClick={() => goTo(i)} aria-label={`Show ${o.title}`} aria-current={i === active ? "true" : undefined} className="flex h-11 flex-1 items-center">
              <span className={`block h-[3px] w-full rounded-full transition-colors duration-500 ${i === active ? "bg-burgundy" : "bg-burgundy/15"}`} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
