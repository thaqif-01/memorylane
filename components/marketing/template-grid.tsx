import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Monogram } from "@/components/brand/monogram";
import { CustomDesignButton } from "@/components/custom/custom-design-request";
import { previewImages } from "@/lib/image-assets";
import { SIGNATURE } from "@/lib/pricing";
import { TEMPLATES } from "@/lib/themes";
import type { ImageAsset } from "@/lib/types";

// Real screenshots of each template's invitation page (see lib/image-assets.ts).
const PREVIEWS: Record<string, ImageAsset> = {
  wedding: previewImages.templateWedding,
  "annual-dinner": previewImages.templateCorporate,
  birthday: previewImages.templateBirthday,
};

/** The three ready-made templates, photo first. Shared by the homepage and /themes. */
export function TemplateGrid() {
  return (
    <ul data-reveal="stagger" className="grid gap-10 sm:grid-cols-3 sm:gap-5 lg:gap-8">
      {TEMPLATES.map((theme) => {
        const t = theme.template;
        const href = `/themes/${theme.slug}`;
        const preview = PREVIEWS[theme.slug];
        return (
          <li key={theme.slug}>
            <Link href={href} className="group block" aria-label={`Preview ${t.name}`}>
              <div className="relative aspect-[4/5] overflow-hidden bg-paper transition-transform duration-500 ease-out group-hover:-translate-y-1">
                {preview && (
                  <Image
                    src={preview.src}
                    alt={preview.alt}
                    fill
                    sizes="(min-width: 1024px) 24rem, (min-width: 640px) 31vw, 92vw"
                    className="zoom-on-hover object-cover object-top"
                  />
                )}
              </div>
            </Link>
            <p className="mt-5 text-[0.75rem] font-semibold uppercase tracking-[0.22em] text-rosewood">{t.bestFor}</p>
            <h3 className="mt-1.5 font-serif text-[1.6rem] leading-tight">{t.name}</h3>
            <p className="mt-1.5 text-muted">{t.mood}</p>
            <Link href={href} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-burgundy underline-offset-4 hover:underline">
              Preview <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Custom Creation: a design service, so it reads as a note, not another template. */
export function CustomCreationBand() {
  return (
    <div id="custom-creation" data-reveal className="scroll-mt-24 border border-dashed border-champagne bg-cream px-6 py-8 sm:px-10 sm:py-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-10">
        <div className="flex items-start gap-5">
          <Monogram className="hidden h-14 w-[4.2rem] shrink-0 text-burgundy sm:block" />
          <div>
            <p className="text-[0.75rem] font-semibold uppercase tracking-[0.22em] text-rosewood">Included with Signature</p>
            <h3 className="mt-1.5 font-serif text-[1.6rem] leading-tight">Custom Creation</h3>
            <p className="mt-1.5 max-w-lg text-muted">
              Share your inspiration and we design your invitation, upload page and gallery. Free with Signature (RM{SIGNATURE.price}).
            </p>
          </div>
        </div>
        <CustomDesignButton className="shrink-0 self-start md:self-center" />
      </div>
    </div>
  );
}
