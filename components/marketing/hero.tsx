import { QrCode } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { homeHero } from "@/lib/image-assets";

export function Hero() {
  return (
    <section className="overflow-hidden bg-ivory">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:pb-28 lg:pt-20">
        <div>
          <p className="font-serif text-lg italic text-wine">The digital wedding guestbook</p>
          <h1 className="mt-4 font-serif text-[2.6rem] leading-[1.08] sm:text-[3.4rem] lg:text-[4rem]">
            Every guest.
            <br />
            Every moment.
            <br />
            <em className="text-wine">Every memory worth keeping.</em>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink">
            Your guests capture the moments you might miss. From heartfelt wishes to joyful celebrations, bring every
            memory together in one beautiful collection.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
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

        {/* The arch frame is the brand motif: a venue doorway, a stationery cut-out. */}
        <div className="relative mx-auto w-full max-w-[26rem] lg:max-w-[30rem]">
          <div aria-hidden className="absolute -right-4 -top-4 bottom-8 left-6 hidden rounded-t-full border border-wine/25 sm:block" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-sand">
            <Image
              src={homeHero.src}
              alt={homeHero.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 30rem, (min-width: 640px) 26rem, 90vw"
              className="object-cover"
            />
          </div>
          {/* The one elevated element: a guest's words laid over the day itself. */}
          <figure className="relative -mt-14 ml-4 mr-10 max-w-xs rounded-xl bg-card p-5 shadow-lift sm:-ml-8">
            <blockquote className="font-serif text-lg italic leading-snug text-burgundy">
              &ldquo;Tok Wan held Nenek&apos;s hand through the whole akad. Fifty-two years and still like this.&rdquo;
            </blockquote>
            <figcaption className="mt-3 text-sm text-muted">Auntie Rosmah, a guest at Aisyah &amp; Daniel&apos;s wedding</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
