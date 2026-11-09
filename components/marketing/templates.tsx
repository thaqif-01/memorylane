import Link from "next/link";
import { Eyebrow } from "@/components/brand/flourish";
import { CustomCreationDetails, CustomCreationMoodboard } from "@/components/custom/custom-creation-card";
import { InvitationPreviewCard } from "@/components/event/invitation-preview-card";
import { ButtonLink } from "@/components/ui/button";
import { TEMPLATES } from "@/lib/themes";

// Three ready-made templates plus the Custom Creation service, staggered like
// proofs laid out on a table: one column on phones, two on tablets, four on
// wide screens. Each template keeps its own palette, independent of the brand.
export function Templates() {
  return (
    <section id="templates" aria-labelledby="templates-title" className="scroll-mt-16 bg-burgundy text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <Eyebrow tone="light">Template gallery</Eyebrow>
            <h2 id="templates-title" className="mt-5 font-serif text-[2.2rem] leading-[1.1] text-ivory sm:text-[3rem]">
              Three ready-made designs, <em className="italic text-blush">or one made just for you.</em>
            </h2>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-ivory/85 lg:col-span-5 lg:col-start-8">
            Choose a design and add your names, date, venue and cover photo. With Signature, we can design one around your own inspiration.
          </p>
        </div>

        <ul className="mt-12 grid gap-16 md:grid-cols-2 md:gap-x-8 md:gap-y-16 lg:mt-16 xl:grid-cols-4 xl:gap-x-7">
          {TEMPLATES.map((theme, index) => {
            const t = theme.template;
            const base = `/themes/${theme.slug}`;
            return (
              <li key={theme.slug} className={index % 2 === 1 ? "xl:mt-14" : ""}>
                <Link href={base} className="group block" aria-label={`Preview the ${t.name} template`}>
                  <InvitationPreviewCard
                    theme={theme}
                    content={theme.preview}
                    className="shadow-lift transition-transform duration-500 group-hover:-translate-y-1"
                  />
                </Link>
                <div className="mt-7 flex items-baseline gap-3">
                  <span className="font-sans text-base font-semibold tabular-nums text-champagne">{t.number}</span>
                  <h3 className="font-serif text-[1.75rem] leading-tight text-ivory">{t.name}</h3>
                </div>
                <p className="mt-1.5 text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-champagne">{t.bestFor}</p>
                <p className="mt-3 leading-relaxed text-ivory/85">{t.mood}</p>
                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2" aria-label="Colours">
                  {t.palette.map((colour) => (
                    <li key={colour.name} className="inline-flex items-center gap-2 text-sm text-ivory/85">
                      <span className="size-4 rounded-full border border-ivory/30" style={{ background: colour.hex }} aria-hidden />
                      {colour.name}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-champagne/25 pt-5">
                  <ButtonLink href={base} variant="light">
                    Preview Template
                  </ButtonLink>
                  <span className="flex gap-4 text-sm">
                    <Link href={`${base}#upload`} className="inline-flex min-h-11 items-center font-semibold text-champagne underline-offset-4 hover:underline">
                      Upload page
                    </Link>
                    <Link href={`${base}#gallery`} className="inline-flex min-h-11 items-center font-semibold text-champagne underline-offset-4 hover:underline">
                      Gallery
                    </Link>
                  </span>
                </div>
              </li>
            );
          })}
          <li id="custom-creation" className="scroll-mt-24 xl:mt-14">
            <CustomCreationMoodboard className="shadow-lift" />
            <CustomCreationDetails />
          </li>
        </ul>
      </div>
    </section>
  );
}
