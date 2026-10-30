import { QrCode } from "lucide-react";
import Image from "next/image";
import { Botanical } from "@/components/ui/botanical";
import { ButtonLink } from "@/components/ui/button";
import { homeHero, homeHeroDetail } from "@/lib/image-assets";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-ivory">
      {/* Rose sprays grow in from the corners, kept clear of the copy. */}
      <Botanical name="roseCornerSpray" className="absolute -left-14 -top-10 w-56 text-wine/55 sm:w-72 lg:-left-10 lg:w-[22rem]" />
      <Botanical name="roseCornerSpray" flip="xy" className="absolute -bottom-12 -right-16 hidden w-80 text-wine/45 lg:block" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 pb-24 pt-36 sm:px-8 sm:pt-44 lg:grid-cols-12 lg:gap-8 lg:pb-32 lg:pt-36">
        <div className="lg:col-span-6 lg:pt-10">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-wine">The digital wedding guestbook</p>
          <h1 className="mt-6 font-serif text-[2.7rem] leading-[1.06] sm:text-[3.6rem] lg:text-[4.1rem]">
            <span className="block">Every guest.</span>
            <span className="block sm:pl-10">Every moment.</span>
            <em className="mt-1 block text-wine sm:pl-20">Every memory worth keeping.</em>
          </h1>
          <p className="mt-8 max-w-lg text-lg leading-relaxed text-ink">
            Your guests capture the moments you might miss. From heartfelt wishes to joyful celebrations, bring every
            memory together in one beautiful collection.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/admin/login" size="lg">
              Create Your Wedding Guestbook
            </ButtonLink>
            <ButtonLink href="/event/demo" size="lg" variant="secondary">
              Explore Sample Wedding
            </ButtonLink>
          </div>
          <p className="mt-8 flex items-start gap-2.5 text-[0.95rem] text-muted">
            <QrCode className="mt-0.5 size-[1.1rem] shrink-0 text-wine" aria-hidden />
            Guests don&apos;t need an app. They scan a QR code and share from their phone.
          </p>
        </div>

        {/* Editorial pairing: a large arch-framed photograph with a smaller
            guest photo mounted over its corner, like a print on a page. */}
        <div className="relative mx-auto w-full max-w-md lg:col-span-6 lg:max-w-none">
          <div className="relative ml-auto w-[86%] lg:w-[78%]">
            <div aria-hidden className="absolute -inset-3 rounded-t-full border border-wine/25" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-sand">
              <Image
                src={homeHero.src}
                alt={homeHero.alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 34rem, (min-width: 640px) 24rem, 80vw"
                className="object-cover"
              />
            </div>
          </div>
          <figure className="absolute -bottom-10 left-0 w-[46%] -rotate-3 bg-card p-2.5 pb-3 shadow-lift lg:-bottom-14 lg:w-[40%]">
            <div className="relative aspect-[4/5] overflow-hidden bg-sand">
              <Image src={homeHeroDetail.src} alt={homeHeroDetail.alt} fill sizes="(min-width: 1024px) 15rem, 40vw" className="object-cover" />
            </div>
            <figcaption className="px-1 pt-2.5 font-serif text-[0.95rem] italic leading-snug text-burgundy">
              &ldquo;Tok Wan held Nenek&apos;s hand through the whole akad.&rdquo;
              <span className="mt-1 block font-sans text-xs not-italic tracking-[0.12em] text-muted uppercase">Auntie Rosmah</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
