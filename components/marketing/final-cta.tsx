import { Monogram } from "@/components/brand/monogram";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { contactHref } from "@/lib/site-config";

// "Create Your Event" opens the contact link set in lib/site-config.ts; until
// one is set it leads back to the packages.
export function FinalCta() {
  const contact = contactHref("creating an event");
  return (
    <section aria-labelledby="final-cta-title" className="bg-burgundy text-ivory">
      <div data-reveal className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-8 lg:py-32">
        <Monogram className="mx-auto h-16 w-[4.8rem] text-champagne" />
        <h2 id="final-cta-title" className="mt-8 font-serif text-[2.3rem] leading-[1.08] text-ivory sm:text-[3.4rem]">
          Your memories deserve a <em className="italic text-blush">beautiful place.</em>
        </h2>
        <div className="mt-10">
          {contact ? (
            <a href={contact} className={buttonClasses({ size: "lg", variant: "light" })}>
              Create Your Event
            </a>
          ) : (
            <ButtonLink href="/#pricing" size="lg" variant="light">
              Create Your Event
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
}
