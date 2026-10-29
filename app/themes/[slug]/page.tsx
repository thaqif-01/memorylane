import { ArrowLeft, Eye } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventInvitation } from "@/components/event/event-invitation";
import { MemoryImage } from "@/components/gallery/memory-image";
import { THEME_LIST, themeBySlug, type EventTheme } from "@/lib/themes";

export function generateStaticParams() {
  return THEME_LIST.map((theme) => ({ slug: theme.slug }));
}

export async function generateMetadata({ params }: PageProps<"/themes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const theme = themeBySlug(slug);
  return { title: theme ? `${theme.label} theme preview` : "Theme preview" };
}

export default function ThemePreviewPage({ params }: PageProps<"/themes/[slug]">) {
  // Reading params inside Suspense keeps navigation instant; all four themes
  // are still fully prerendered via generateStaticParams.
  return (
    <Suspense fallback={<div className="min-h-dvh bg-ivory" aria-busy="true" />}>
      <ThemePreview params={params} />
    </Suspense>
  );
}

async function ThemePreview({ params }: { params: PageProps<"/themes/[slug]">["params"] }) {
  const { slug } = await params;
  const theme = themeBySlug(slug);
  if (!theme) notFound();

  return (
    <EventInvitation
      theme={theme}
      content={theme.preview}
      uploadHref="/event/demo/upload"
      albumHref="#sample-memories"
      topBar={<PreviewBar current={theme} />}
    >
      <section id="sample-memories" aria-labelledby="sample-memories-title" className="mx-auto mt-16 max-w-4xl scroll-mt-24">
        <h2 id="sample-memories-title" className={`text-center text-3xl ${theme.classes.heading}`}>
          Shared memories
        </h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-3">
          {theme.preview.samples.map((sample) => (
            <li key={sample.image.src} className={`overflow-hidden ${theme.classes.radius} ${theme.classes.surface}`}>
              <MemoryImage image={{ ...sample.image, width: 4, height: 5 }} sizes="(min-width: 640px) 30vw, 92vw" />
              <div className="p-4">
                <p className={theme.ornament === "floral" ? "font-serif text-lg italic leading-snug" : "text-[0.95rem] leading-snug"}>
                  &ldquo;{sample.caption}&rdquo;
                </p>
                <p className={`mt-2 text-xs uppercase tracking-[0.14em] ${theme.classes.muted}`}>{sample.guestName}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className={`mt-8 text-center text-sm ${theme.classes.muted}`}>
          Design preview with sample content. &ldquo;Upload Your Memory&rdquo; opens the live wedding demo.
        </p>
      </section>
    </EventInvitation>
  );
}

function PreviewBar({ current }: { current: EventTheme }) {
  return (
    <div className="sticky top-0 z-30 border-b border-line bg-ivory/95 text-charcoal backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-3 text-sm">
          <Link href="/themes" className="inline-flex items-center gap-1.5 text-ink hover:text-charcoal">
            <ArrowLeft className="size-4" aria-hidden /> All themes
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-champagne-soft px-2.5 py-0.5 text-xs text-champagne-deep">
            <Eye className="size-3.5" aria-hidden /> Theme preview
          </span>
        </div>
        <nav aria-label="Themes" className="-mx-1 overflow-x-auto">
          <ul className="flex gap-1">
            {THEME_LIST.map((theme) => (
              <li key={theme.slug}>
                <Link
                  href={`/themes/${theme.slug}`}
                  aria-current={theme.slug === current.slug ? "page" : undefined}
                  className={`block whitespace-nowrap rounded-full px-3 py-1.5 text-sm ${
                    theme.slug === current.slug ? "bg-charcoal text-ivory" : "text-ink hover:bg-charcoal/5"
                  }`}
                >
                  {theme.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
