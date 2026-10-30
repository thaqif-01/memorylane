import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { InvitationPreviewCard } from "@/components/event/invitation-preview-card";
import { DemoStrip } from "@/components/layout/demo-strip";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SectionHeading } from "@/components/marketing/section-heading";
import { THEME_LIST } from "@/lib/themes";

export const metadata: Metadata = {
  title: "Theme previews",
  description: "See how an Evermory guestbook looks for weddings, annual dinners, birthdays and special events.",
};

export default function ThemesPage() {
  return (
    <>
      <DemoStrip />
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <SectionHeading eyebrow="Event themes" title="One Evermory, styled for each occasion.">
            Every theme shares the same simple guest experience and the Evermory brand, with its own colour and mood. These are design
            previews with sample content.
          </SectionHeading>

          <ul className="mt-14 grid gap-8 md:grid-cols-2">
            {THEME_LIST.map((theme, index) => (
              <li key={theme.slug}>
                <Link href={`/themes/${theme.slug}`} className="group block">
                  <InvitationPreviewCard
                    theme={theme}
                    priority={index === 0}
                    content={{ ...theme.preview, cover: theme.preview.cover }}
                    className="transition-transform duration-500 group-hover:-translate-y-1"
                  />
                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-2xl text-burgundy">{theme.label}</h2>
                      <p className="mt-1 text-muted">{theme.summary}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-wine group-hover:underline">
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
