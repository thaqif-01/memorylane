import { ArrowLeft, Eye } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventInvitation } from "@/components/event/event-invitation";
import { TemplateUploadPreview } from "@/components/event/template-upload-preview";
import { MemoryImage } from "@/components/gallery/memory-image";
import { TEMPLATES, THEME_LIST, themeBySlug, type EventTheme } from "@/lib/themes";

export function generateStaticParams() {
  return THEME_LIST.map((theme) => ({ slug: theme.slug }));
}

export async function generateMetadata({ params }: PageProps<"/themes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const theme = themeBySlug(slug);
  const name = theme?.template?.name ?? theme?.label;
  return { title: name ? `${name} template preview` : "Template preview" };
}

export default function ThemePreviewPage({ params }: PageProps<"/themes/[slug]">) {
  // Reading params inside Suspense keeps navigation instant; every theme is
  // still fully prerendered via generateStaticParams.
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
  const c = theme.classes;

  return (
    <EventInvitation
      theme={theme}
      content={theme.preview}
      uploadHref="#upload"
      albumHref="#gallery"
      topBar={<PreviewBar current={theme} />}
    >
      <section id="upload" aria-labelledby="upload-title" className="mx-auto mt-20 max-w-4xl scroll-mt-32">
        <p className={`text-center text-sm ${c.eyebrow}`}>Upload page</p>
        <h2 id="upload-title" className={`mt-1 text-center text-3xl ${c.heading}`}>
          Where guests add their memories
        </h2>
        <div className="mt-8">
          <TemplateUploadPreview theme={theme} />
        </div>
      </section>

      <section id="gallery" aria-labelledby="gallery-title" className="mx-auto mt-20 max-w-4xl scroll-mt-32">
        <p className={`text-center text-sm ${c.eyebrow}`}>Gallery</p>
        <h2 id="gallery-title" className={`mt-1 text-center text-3xl ${c.heading}`}>
          Shared memories
        </h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-3">
          {theme.preview.samples.map((sample) => (
            <li key={sample.image.src} className={`overflow-hidden ${c.radius} ${c.surface}`}>
              <MemoryImage image={{ ...sample.image, width: 4, height: 5 }} sizes="(min-width: 640px) 30vw, 92vw" />
              <div className="p-4">
                <p className={theme.ornament === "botanical" ? "font-serif text-lg italic leading-snug" : "leading-snug"}>
                  &ldquo;{sample.caption}&rdquo;
                </p>
                <p className={`mt-2 text-sm font-bold ${c.muted}`}>{sample.guestName}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className={`mt-8 text-center text-sm ${c.muted}`}>Design preview with sample content.</p>
      </section>

      {/* Call to action after every template preview */}
      <section aria-labelledby="template-cta" className={`mx-auto mt-20 max-w-2xl border-t px-2 pt-12 text-center ${c.rule}`}>
        <p className={`text-sm ${c.eyebrow}`}>{theme.template ? `Template ${theme.template.number}` : "Template"}</p>
        <h2 id="template-cta" className={`mt-1 text-3xl ${c.heading}`}>
          Create your event with {theme.template?.name ?? theme.label}
        </h2>
        <p className={`mx-auto mt-3 max-w-md ${c.muted}`}>
          Choose a package, then add your names, date, venue and cover photo. Or try the working demo first.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/#pricing" className={`inline-flex h-12 items-center justify-center px-6 font-bold ${c.primaryButton}`}>
            View Packages
          </Link>
          <Link href="/demo" className={`inline-flex h-12 items-center justify-center px-6 font-bold ${c.secondaryButton}`}>
            Try the full demo
          </Link>
        </div>
      </section>
    </EventInvitation>
  );
}

const SECTIONS = [
  ["Guest page", "#event-title"],
  ["Upload page", "#upload"],
  ["Gallery", "#gallery"],
] as const;

function PreviewBar({ current }: { current: EventTheme }) {
  const list = current.template ? TEMPLATES : THEME_LIST;
  return (
    <div className="sticky top-0 z-30 border-b border-line bg-ivory/95 text-burgundy backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-1.5 px-4 py-2 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center justify-between gap-3 text-sm">
          <Link href="/#templates" className="inline-flex min-h-10 items-center gap-1.5 text-ink hover:text-burgundy">
            <ArrowLeft className="size-4" aria-hidden /> All templates
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-petal px-2.5 py-0.5 text-sm text-rosewood">
            <Eye className="size-3.5" aria-hidden /> Preview
          </span>
        </div>
        <nav aria-label="Templates" className="-mx-1 overflow-x-auto">
          <ul className="flex gap-1">
            {list.map((theme) => (
              <li key={theme.slug}>
                <Link
                  href={`/themes/${theme.slug}`}
                  aria-current={theme.slug === current.slug ? "page" : undefined}
                  className={`block whitespace-nowrap rounded-lg px-3 py-2 text-sm ${
                    theme.slug === current.slug ? "bg-burgundy text-white" : "text-ink hover:bg-burgundy/5"
                  }`}
                >
                  {theme.template?.name ?? theme.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Sections" className="-mx-1 overflow-x-auto border-t border-line pt-1.5 md:hidden">
          <ul className="flex gap-4 px-1">
            {SECTIONS.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="block whitespace-nowrap py-1.5 text-sm font-bold text-rosewood">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
