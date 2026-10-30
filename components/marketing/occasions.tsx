import { Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { OCCASIONS } from "@/lib/mock-data";
import { SectionHeading } from "./section-heading";

const WEDDING_INCLUDES = [
  "An invitation-style page for guests",
  "A shared album of every photo and wish",
  "A private dashboard for the two of you",
  "Your QR code, ready to print",
];

// Weddings are the product, so they get a full-width feature. The other
// occasions are available but sit in a quieter supporting row.
export function Occasions() {
  const [wedding, ...others] = OCCASIONS;

  return (
    <section id="occasions" aria-labelledby="occasions-title" className="bg-ivory">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        <SectionHeading id="occasions-title" eyebrow="Occasions" title="Made first and foremost for weddings.">
          Evermory is built around the wedding day, and adapts beautifully to the other celebrations in your life.
        </SectionHeading>

        <article className="mt-14 grid overflow-hidden rounded-2xl bg-card shadow-soft md:grid-cols-[0.9fr_1.1fr]">
          <div className="relative aspect-[4/5] md:aspect-auto md:min-h-[32rem]">
            <Image
              src={wedding.image.src}
              alt={wedding.image.alt}
              fill
              sizes="(min-width: 768px) 42vw, 92vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-12">
            <p className="font-serif text-lg italic text-wine">{wedding.kicker}</p>
            <h3 className="mt-2 font-serif text-[2.4rem] leading-tight">{wedding.title}</h3>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-ink">{wedding.description}</p>
            <ul className="mt-7 space-y-3">
              {WEDDING_INCLUDES.map((item) => (
                <li key={item} className="flex items-start gap-3 text-ink">
                  <Check className="mt-1 size-4 shrink-0 text-wine" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/event/demo">Explore Sample Wedding</ButtonLink>
              <ButtonLink href="/themes/wedding" variant="secondary">
                Preview the wedding theme
              </ButtonLink>
            </div>
          </div>
        </article>

        <div className="mt-14">
          <p className="font-serif text-xl text-burgundy">Also for</p>
          <ul className="mt-5 grid gap-6 border-t border-line pt-6 md:grid-cols-3">
            {others.map((occasion) => (
              <li key={occasion.category}>
                <Link href={`/themes/${occasion.category}`} className="group flex items-start gap-4">
                  <span className="relative size-20 shrink-0 overflow-hidden rounded-t-full bg-sand">
                    <Image src={occasion.image.src} alt="" fill sizes="80px" className="object-cover" />
                  </span>
                  <span>
                    <span className="block font-serif text-xl text-burgundy group-hover:underline">{occasion.title}</span>
                    <span className="mt-1 block text-[0.95rem] leading-relaxed text-muted">{occasion.description}</span>
                    <span className="mt-2 block text-sm font-bold text-wine">Preview theme</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
