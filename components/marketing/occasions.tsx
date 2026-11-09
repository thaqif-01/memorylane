import Image from "next/image";
import { Eyebrow } from "@/components/brand/flourish";
import { marketingImages } from "@/lib/image-assets";

const OCCASIONS = [
  { title: "Weddings & engagements", body: "From the akad nikah to the last dance, the moments your photographer can't catch." },
  { title: "Birthdays", body: "First birthdays to milestone sixtieths, with a photo and a wish from everyone." },
  { title: "Corporate events & annual dinners", body: "Award moments, team tables and stage performances for the whole company." },
  { title: "Family gatherings", body: "Reunions and open houses, kept together for every generation." },
  { title: "Anniversaries", body: "Years of togetherness, retold by the people who were there." },
  { title: "Special celebrations", body: "Graduations, launches, farewells and every occasion in between." },
];

// A dark burgundy band: an editorial index of occasions beside a collage of
// four portrait photographs.
export function Occasions() {
  const photos = [marketingImages.wedding, marketingImages.corporate, marketingImages.birthday, marketingImages.family];
  return (
    <section id="occasions" aria-labelledby="occasions-title" className="scroll-mt-16 bg-burgundy text-ivory">
      <div className="mx-auto grid max-w-7xl gap-14 px-4 py-20 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:py-28">
        <div className="lg:col-span-6">
          <Eyebrow tone="light">Occasions</Eyebrow>
          <h2 id="occasions-title" className="mt-5 font-serif text-[2.2rem] leading-[1.1] text-ivory sm:text-[3rem]">
            Not only for weddings. <em className="italic text-blush">For every gathering worth keeping.</em>
          </h2>
          <ol className="mt-10 border-t border-champagne/30">
            {OCCASIONS.map((o, i) => (
              <li key={o.title} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-champagne/30 py-4 sm:grid-cols-[3rem_1fr]">
                <span className="pt-1.5 font-sans text-sm font-semibold tabular-nums text-champagne">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-serif text-[1.3rem] leading-snug text-ivory">{o.title}</h3>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-ivory/85">{o.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="grid grid-cols-2 gap-3 self-center sm:gap-4 lg:col-span-5 lg:col-start-8">
          {photos.map((photo, i) => (
            <div
              key={photo.src}
              className={`relative aspect-[4/5] overflow-hidden bg-wine ${i === 0 ? "rounded-t-full" : ""} ${i % 2 === 1 ? "translate-y-8" : ""}`}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1024px) 18rem, 45vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
