import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { marketingImages } from "@/lib/image-assets";

// Four occasions, photo first. Every template suits every occasion; each link
// opens a template preview filled with that kind of sample event.
const OCCASIONS = [
  { title: "Weddings & engagements", image: marketingImages.wedding, href: "/themes/botanical?sample=wedding" },
  { title: "Birthdays", image: marketingImages.birthday, href: "/themes/joyful?sample=birthday" },
  { title: "Corporate events", image: marketingImages.corporate, href: "/themes/modern?sample=corporate" },
  { title: "Family celebrations", image: marketingImages.family, href: "/themes/botanical?sample=family" },
];

export function Occasions() {
  return (
    <section id="occasions" aria-labelledby="occasions-title" className="scroll-mt-16 bg-ivory">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <h2 id="occasions-title" data-reveal className="max-w-xl font-serif text-[2.3rem] leading-[1.08] sm:text-[3.2rem]">
          One guestbook. <em className="italic text-rosewood">Every celebration.</em>
        </h2>

        <ul data-reveal="stagger" className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:mt-16 lg:grid-cols-4">
          {OCCASIONS.map((o, i) => (
            <li key={o.title} className={i % 2 === 1 ? "lg:mt-12" : ""}>
              <Link href={o.href} className="group block">
                <div className={`relative aspect-[4/5] overflow-hidden bg-paper ${i === 0 ? "rounded-t-full" : ""}`}>
                  <Image src={o.image.src} alt={o.image.alt} fill sizes="(min-width: 1024px) 18rem, 46vw" className="zoom-on-hover object-cover" />
                </div>
                <p className="mt-4 flex items-start justify-between gap-2 font-serif text-[1.15rem] leading-snug text-burgundy sm:text-[1.3rem]">
                  {o.title}
                  <ArrowUpRight className="mt-1 size-4 shrink-0 text-rosewood transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden />
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
