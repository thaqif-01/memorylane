import { Pricing } from "./pricing";
import { CustomCreationBand, TemplateGrid } from "./template-grid";

/** Section 5: pick a design, then a package. */
export function TemplatesAndPricing() {
  return (
    <section id="templates" aria-labelledby="templates-title" className="scroll-mt-16 bg-ivory">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <div data-reveal className="max-w-2xl">
          <h2 id="templates-title" className="font-serif text-[2.3rem] leading-[1.08] sm:text-[3.2rem]">
            Three designs. <em className="italic text-rosewood">Or your own.</em>
          </h2>
          <p className="mt-4 text-lg text-muted">Add your names, date and cover photo to any template.</p>
        </div>

        <div className="mt-12 lg:mt-14">
          <TemplateGrid />
        </div>
        <div className="mt-10">
          <CustomCreationBand />
        </div>

        <div className="mt-24 border-t border-line pt-20 lg:mt-32 lg:pt-28">
          <Pricing />
        </div>
      </div>
    </section>
  );
}
