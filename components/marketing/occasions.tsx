import Image from "next/image";
import Link from "next/link";
import { Botanical } from "@/components/ui/botanical";
import { ButtonLink } from "@/components/ui/button";
import { OCCASIONS } from "@/lib/mock-data";

const WEDDING_INCLUDES = [
  "An invitation-style page for your guests",
  "A shared album of every photo and wish",
  "A private dashboard for the two of you",
  "Your QR code, ready to print",
];

// Weddings are the product: a full editorial spread with florals. The other
// occasions are available but sit in a quiet line beneath it.
export function Occasions() {
  const [wedding, ...others] = OCCASIONS;

  return (
    <section id="occasions" aria-labelledby="occasions-title" className="overflow-hidden bg-ivory">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        <div className="grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
          {/* Arch-framed wedding photograph with a rose spray behind it. */}
          <div className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none">
            <Botanical name="roseCornerSpray" className="absolute -left-20 -top-16 w-72 text-wine/50 sm:-left-24 sm:w-80" />
            <Botanical name="leafBranch" className="absolute -right-6 bottom-6 w-14 rotate-[8deg] text-wine/50" />
            <div className="relative mx-auto w-[88%]">
              <div aria-hidden className="absolute -inset-3 rounded-t-full border border-wine/25" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-sand">
                <Image src={wedding.image.src} alt={wedding.image.alt} fill sizes="(min-width: 1024px) 26rem, 80vw" className="object-cover" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-wine">The heart of Evermory</p>
            <h2 id="occasions-title" className="mt-5 font-serif text-[2.8rem] leading-[1.05] sm:text-[3.6rem]">
              Made for <em className="text-wine">weddings.</em>
            </h2>
            <p className="mt-3 font-serif text-xl italic text-muted">{wedding.kicker}</p>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink">{wedding.description}</p>
            <ul className="mt-8 space-y-3.5">
              {WEDDING_INCLUDES.map((item) => (
                <li key={item} className="flex items-center gap-3 text-ink">
                  <Botanical name="roseBloom" className="w-5 shrink-0 text-wine" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/event/demo">Explore Sample Wedding</ButtonLink>
              <ButtonLink href="/themes/wedding" variant="secondary">
                Preview the wedding theme
              </ButtonLink>
            </div>
          </div>
        </div>

        <div className="mt-24 border-t border-line pt-10">
          <p className="font-serif text-xl italic text-burgundy">Also beautifully suited to</p>
          <ul className="mt-6 grid gap-8 md:grid-cols-3">
            {others.map((occasion) => (
              <li key={occasion.category}>
                <Link href={`/themes/${occasion.category}`} className="group flex items-start gap-4">
                  <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-t-full bg-sand">
                    <Image src={occasion.image.src} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                  <span>
                    <span className="block font-serif text-xl text-burgundy underline-offset-4 group-hover:underline">{occasion.title}</span>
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
