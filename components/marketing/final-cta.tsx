import { Flourish } from "@/components/brand/flourish";
import { Monogram } from "@/components/brand/monogram";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { contactHref } from "@/lib/site-config";

// Burgundy closing band that flows into the dark wine footer.
// "Create Your Event" opens a contact link when one is configured in
// lib/site-config.ts; until then it leads to the packages.
export function FinalCta() {
  const contact = contactHref("creating an event");
  return (
    <section aria-labelledby="final-cta-title" className="relative overflow-hidden bg-burgundy text-ivory">
      <div className="relative mx-auto max-w-3xl px-4 pb-20 pt-20 text-center sm:px-8 lg:pb-24 lg:pt-24">
        <Monogram className="mx-auto h-28 w-[8.4rem] text-champagne sm:h-32 sm:w-[9.6rem]" />
        <h2 id="final-cta-title" className="mt-8 font-serif text-[2.4rem] leading-[1.08] text-ivory sm:text-[3.4rem]">
          Make every moment part of the <span className="font-calligraphy text-[1.3em] font-normal leading-none text-blush">story</span>.
        </h2>
        <Flourish className="mx-auto mt-7 w-40 text-champagne" />
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ivory/80">
          Choose a template, share one QR code and let your guests fill the guestbook.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          {contact ? (
            <a href={contact} className={buttonClasses({ size: "lg", variant: "light" })}>
              Create Your Event
            </a>
          ) : (
            <ButtonLink href="/#pricing" size="lg" variant="light">
              Create Your Event
            </ButtonLink>
          )}
          <ButtonLink href="/demo" size="lg" variant="outlineLight">
            Explore the Demo
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
