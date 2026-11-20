import type { CSSProperties } from "react";
import { AddOnsSection } from "./add-ons";
import { Pricing } from "./pricing";
import { TemplateGrid } from "./template-grid";

/** Section 5: pick a design, add extras, then a package. */
export function TemplatesAndPricing() {
  return (
    <section id="templates" aria-labelledby="templates-title" className="scroll-mt-16 bg-ivory">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <div data-reveal className="max-w-3xl">
          <h2 id="templates-title" className="font-serif text-[2.3rem] leading-[1.08] sm:text-[3.2rem]">
            Three signature styles. Fifteen color combinations. <em className="italic text-rosewood">Your event, your way.</em>
          </h2>
          <p className="mt-4 text-lg text-muted">Choose your favorite style and make it yours with five curated color palettes. Every template suits every type of event.</p>
        </div>

        <div className="mt-12 lg:mt-14">
          <TemplateGrid mode="tabs" />
        </div>

        <div className="cv-auto mt-24 border-t border-line pt-20 lg:mt-32 lg:pt-28" style={{ "--cv-h": "2400px" } as CSSProperties}>
          <Pricing />
        </div>

        <div className="mt-24 border-t border-line pt-20 lg:mt-32 lg:pt-28">
          <AddOnsSection />
        </div>
      </div>
    </section>
  );
}
