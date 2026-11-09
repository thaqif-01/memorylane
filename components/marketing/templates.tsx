import Link from "next/link";
import { Eyebrow } from "@/components/brand/flourish";
import { InvitationPreviewCard } from "@/components/event/invitation-preview-card";
import { ButtonLink } from "@/components/ui/button";
import { TEMPLATES } from "@/lib/themes";

// The three ready-made templates, staggered like proofs laid out on a table.
// Each template keeps its own palette, independent of the Evermory brand.
export function Templates() {
  return (
    <section id="templates" aria-labelledby="templates-title" className="scroll-mt-16 bg-burgundy text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <Eyebrow tone="light">Template gallery</Eyebrow>
            <h2 id="templates-title" className="mt-5 font-serif text-[2.2rem] leading-[1.1] text-ivory sm:text-[3rem]">
              Three designs, <em className="italic text-blush">each made for its occasion.</em>
            </h2>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-ivory/85 lg:col-span-5 lg:col-start-8">
            Add your names, date, venue and cover photo. Preview the guest page, upload page and gallery before you choose.
          </p>
        </div>

        <ul className="mt-12 grid gap-16 md:grid-cols-3 md:gap-6 lg:mt-16 lg:gap-10">
          {TEMPLATES.map((theme, index) => {
            const t = theme.template;
            const base = `/themes/${theme.slug}`;
            return (
              <li key={theme.slug} className={index === 1 ? "md:mt-16" : ""}>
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
        </ul>
      </div>
    </section>
  );
}
