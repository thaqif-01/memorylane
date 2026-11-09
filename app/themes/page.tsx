import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { InvitationPreviewCard } from "@/components/event/invitation-preview-card";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { TEMPLATES } from "@/lib/themes";

export const metadata: Metadata = {
  title: "Templates",
  description: "Botanical Elegance, Modern Signature and Joyful Moments: Evermory's ready-made event guestbook templates.",
};

export default function ThemesPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-ivory">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.26em] text-rosewood">Templates</p>
            <h1 className="mt-4 font-serif text-[2.3rem] leading-[1.1] sm:text-[3rem]">Three designs, ready for your event.</h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              Every template shares the same simple guest experience. Open one to preview its guest page, upload page and
              gallery with sample content.
            </p>
          </div>

          <ul className="mt-12 grid gap-12 md:grid-cols-3 md:gap-6 lg:gap-10">
            {TEMPLATES.map((theme, index) => (
              <li key={theme.slug}>
                <Link href={`/themes/${theme.slug}`} className="group block">
                  <InvitationPreviewCard
                    theme={theme}
                    priority={index === 0}
                    content={theme.preview}
                    className="shadow-soft transition-transform duration-500 group-hover:-translate-y-1"
                  />
                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-2xl text-burgundy">
                        <span className="mr-2 text-champagne">{theme.template.number}</span>
                        {theme.template.name}
                      </h2>
                      <p className="mt-1 text-muted">{theme.template.bestFor}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-rosewood group-hover:underline">
                      Preview <ArrowUpRight className="size-4" aria-hidden />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
