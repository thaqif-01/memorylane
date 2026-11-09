import Image from "next/image";
import { marketingImages } from "@/lib/image-assets";
import type { ImageAsset } from "@/lib/types";

const EVENTS: { title: string; body: string; image: ImageAsset }[] = [
  {
    title: "Weddings & Engagements",
    body: "From the akad nikah to the last dance, guests catch the moments your photographer can't be there for.",
    image: marketingImages.wedding,
  },
  {
    title: "Corporate & Annual Dinners",
    body: "Award moments, team tables and stage performances, gathered for the whole company to revisit.",
    image: marketingImages.corporate,
  },
  {
    title: "Birthdays & Celebrations",
    body: "First birthdays to milestone sixtieths, with a photo and a wish from everyone who came.",
    image: marketingImages.birthday,
  },
  {
    title: "Family Gatherings & Special Events",
    body: "Reunions, anniversaries and open houses, kept together for every generation.",
    image: marketingImages.family,
  },
];

// Portrait photographs in a staggered row on desktop; a compact list with
// thumbnails on phones, so four categories never become a long scroll.
export function Occasions() {
  return (
    <section id="events" aria-labelledby="events-title" className="scroll-mt-16 bg-ivory">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.26em] text-moss">Events we support</p>
            <h2 id="events-title" className="mt-4 font-serif text-[2.1rem] leading-[1.12] sm:text-[2.7rem]">
              Made for every occasion worth remembering.
            </h2>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-muted lg:col-span-5 lg:col-start-8">
            Whether it&apos;s two hundred wedding guests or a team of fifty, everyone shares in the same place.
          </p>
        </div>

        <ul className="mt-12 grid gap-7 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-6">
          {EVENTS.map((event, index) => (
            <li
              key={event.title}
              className={`grid grid-cols-[6.5rem_1fr] items-center gap-5 sm:block ${index % 2 === 1 ? "lg:mt-16" : ""}`}
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-paper sm:rounded-t-[10rem]">
                <Image src={event.image.src} alt={event.image.alt} fill sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 104px" className="object-cover" />
              </div>
              <div className="sm:mt-5">
                <h3 className="font-serif text-[1.3rem] leading-snug sm:text-[1.45rem]">{event.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{event.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
