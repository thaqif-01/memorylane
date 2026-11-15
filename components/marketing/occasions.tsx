"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { marketingImages } from "@/lib/image-assets";

// Four occasions as a swipeable slider: cards snap into place on touch and
// trackpads, with arrow buttons and position dots for mouse and keyboard.
// Every template suits every occasion; each card opens a template preview
// filled with that kind of sample event.
const OCCASIONS = [
  { title: "Weddings & engagements", note: "From akad to the last dance", image: marketingImages.wedding, href: "/themes/botanical?sample=wedding" },
  { title: "Birthdays", note: "Big numbers, bigger smiles", image: marketingImages.birthday, href: "/themes/joyful?sample=birthday" },
  { title: "Corporate events", note: "Annual dinners and award nights", image: marketingImages.corporate, href: "/themes/modern?sample=corporate" },
  { title: "Family celebrations", note: "Reunions, anniversaries, open houses", image: marketingImages.family, href: "/themes/botanical?sample=family" },
];

export function Occasions() {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  // Follow the scroll position to light the right dot and disable the arrows at the ends.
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
    "inline-flex size-12 items-center justify-center rounded-full border border-burgundy/30 text-burgundy transition-colors hover:bg-burgundy hover:text-ivory disabled:pointer-events-none disabled:opacity-35";

  return (
    <section id="occasions" aria-labelledby="occasions-title" aria-roledescription="carousel" className="scroll-mt-16 overflow-hidden bg-ivory">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <div className="flex items-end justify-between gap-6">
          <h2 id="occasions-title" data-reveal className="max-w-xl font-serif text-[2.3rem] leading-[1.08] sm:text-[3.2rem]">
            One guestbook. <em className="italic text-rosewood">Every celebration.</em>
          </h2>
          <div className="hidden shrink-0 gap-3 sm:flex">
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
          className="-mx-4 mt-12 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto scroll-smooth px-4 pb-2 sm:scroll-px-8 [scrollbar-width:none] sm:-mx-8 sm:gap-6 sm:px-8 lg:mt-14 [&::-webkit-scrollbar]:hidden"
        >
          {OCCASIONS.map((o, i) => (
            <li
              key={o.title}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${OCCASIONS.length}: ${o.title}`}
              className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]"
            >
              <Link href={o.href} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-paper">
                  <Image src={o.image.src} alt={o.image.alt} fill sizes="(min-width: 1024px) 26rem, (min-width: 640px) 46vw, 78vw" className="zoom-on-hover object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2b030c]/75 via-[#2b030c]/25 to-transparent px-5 pb-5 pt-16">
                    <p className="text-sm text-[#f7eddd]/85">{o.note}</p>
                    <p className="mt-1 flex items-start justify-between gap-2 font-serif text-[1.45rem] leading-snug text-[#f7eddd]">
                      {o.title}
                      <ArrowUpRight
                        className="mt-1.5 size-5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        strokeWidth={1.5}
                        aria-hidden
                      />
                    </p>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex items-center justify-center gap-2.5" role="group" aria-label="Choose an occasion">
          {OCCASIONS.map((o, i) => (
            <button
              key={o.title}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show ${o.title}`}
              aria-current={i === active ? "true" : undefined}
              className="flex size-6 items-center justify-center"
            >
              <span className={`block h-2 rounded-full transition-all duration-300 ${i === active ? "w-7 bg-burgundy" : "w-2 bg-burgundy/25"}`} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
