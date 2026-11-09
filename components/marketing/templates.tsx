import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { InvitationPreviewCard } from "@/components/event/invitation-preview-card";
import { TEMPLATES } from "@/lib/themes";

// The three ready-made templates, staggered like proofs laid out on a table.
// Each links to a full preview of its guest page, upload page and gallery.
export function Templates() {
  return (
    <section id="templates" aria-labelledby="templates-title" className="scroll-mt-16 bg-ivory">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.26em] text-moss">Template gallery</p>
            <h2 id="templates-title" className="mt-4 font-serif text-[2.1rem] leading-[1.12] sm:text-[2.7rem]">
              Three designs, ready for your event.
            </h2>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-muted lg:col-span-5 lg:col-start-8">
            Add your names, date, venue and cover photo. Your guests see a page that feels made for the occasion.
          </p>
        </div>

        <ul className="mt-12 grid gap-16 md:grid-cols-3 md:gap-6 lg:mt-16 lg:gap-10">
          {TEMPLATES.map((theme, index) => {
            const t = theme.template;
            const base = `/themes/${theme.slug}`;
            return (
              <li key={theme.slug} className={index === 1 ? "md:mt-14" : ""}>
                <Link href={base} className="group block" aria-label={`Preview the ${t.name} template`}>
                  <InvitationPreviewCard
                    theme={theme}
                    content={theme.preview}
                    className="shadow-soft transition-transform duration-500 group-hover:-translate-y-1"
                  />
                </Link>
                <div className="mt-6 flex items-baseline gap-3">
                  <span className="font-serif text-lg text-sand">{t.number}</span>
                  <h3 className="font-serif text-[1.6rem] leading-tight">{t.name}</h3>
                </div>
                <p className="mt-1 text-sm font-bold uppercase tracking-[0.12em] text-moss">{t.bestFor}</p>
                <p className="mt-3 leading-relaxed text-muted">{t.mood}</p>
                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2" aria-label="Colours">
                  {t.palette.map((colour) => (
                    <li key={colour.name} className="inline-flex items-center gap-2 text-sm text-ink">
                      <span className="size-4 rounded-full border border-black/10" style={{ background: colour.hex }} aria-hidden />
                      {colour.name}
                    </li>
                  ))}
                </ul>
                <nav aria-label={`${t.name} previews`} className="mt-5 border-t border-line pt-4">
                  <p className="text-sm text-muted">Preview the</p>
                  <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1">
                    {[
                      ["Guest page", base],
                      ["Upload page", `${base}#upload`],
                      ["Gallery", `${base}#gallery`],
                    ].map(([label, href]) => (
                      <li key={label}>
                        <Link
                          href={href}
                          className="inline-flex min-h-11 items-center gap-1 font-bold text-forest underline-offset-4 hover:underline"
                        >
                          {label} <ArrowRight className="size-3.5" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
