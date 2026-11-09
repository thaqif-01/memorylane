import { Botanical } from "@/components/ui/botanical";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { contactHref } from "@/lib/site-config";

// Deep Forest closing band that flows into the footer.
export function FinalCta() {
  const contact = contactHref();
  return (
    <section aria-labelledby="final-cta-title" className="relative overflow-hidden bg-forest text-mist">
      <Botanical name="leafBranch" className="absolute -left-3 bottom-0 w-16 -rotate-[14deg] text-sage/35 sm:left-10 sm:w-20" />
      <div className="relative mx-auto max-w-3xl px-4 pb-16 pt-20 text-center sm:px-8 lg:pb-20 lg:pt-28">
        <h2 id="final-cta-title" className="font-serif text-[2.1rem] leading-[1.12] text-white sm:text-[2.9rem]">
          See it the way your guests will.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-mist/90">
          Open the sample event, try the upload page and explore the organiser dashboard. No sign-up needed.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/demo" size="lg" variant="light">
            Explore Demo
          </ButtonLink>
          {contact ? (
            <a href={contact} className={buttonClasses({ size: "lg", variant: "outlineLight" })}>
              Contact Evermory
            </a>
          ) : (
            <ButtonLink href="/#pricing" size="lg" variant="outlineLight">
              View Pricing
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
}
