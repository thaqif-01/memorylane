"use client";

import { ArrowLeft, Eye } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { EVENT_TEMPLATES, getSampleEvent, resolveDesign, SAMPLE_EVENTS, type SampleEventId, type TemplateId } from "@/lib/event-design";
import { PalettePicker } from "./palette-picker";
import { GalleryPagePreview, InvitationPagePreview, UploadPagePreview } from "./template-pages";
import { ThemeScope } from "./theme-scope";

const PAGES = [
  { id: "invitation", label: "Invitation" },
  { id: "upload", label: "Upload page" },
  { id: "gallery", label: "Gallery" },
] as const;
type PageId = (typeof PAGES)[number]["id"];

/**
 * A template's three guest pages at full size with sample content. Palette,
 * sample event and page switch instantly; all three pages share the palette.
 * ?palette=, ?sample= and ?page= in the URL set the starting view.
 */
export function TemplatePreview({ templateId }: { templateId: TemplateId }) {
  const params = useSearchParams();
  const initial = resolveDesign(templateId, params.get("palette"));
  const template = initial.template;
  const [paletteId, setPaletteId] = useState(initial.palette.id);
  const [sampleId, setSampleId] = useState<SampleEventId>(getSampleEvent(params.get("sample"))?.id ?? template.defaultSample);
  const [page, setPage] = useState<PageId>(PAGES.find((p) => p.id === params.get("page"))?.id ?? "invitation");
  const sample = getSampleEvent(sampleId)!;
  const palette = template.palettes.find((p) => p.id === paletteId)!;
  const orderHref = `/order?template=${template.id}&palette=${palette.id}`;

  // Keep the URL shareable without a navigation.
  const remember = (next: Partial<Record<"palette" | "sample" | "page", string>>) => {
    const url = new URL(window.location.href);
    url.searchParams.set("palette", next.palette ?? paletteId);
    url.searchParams.set("sample", next.sample ?? sampleId);
    url.searchParams.set("page", next.page ?? page);
    window.history.replaceState(null, "", url);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-ivory">
      {/* Toolbar in the Evermory brand burgundy, outside the event theme, so it
          never blends into the palette being previewed. */}
      <div className="sticky top-0 z-40 border-b border-wine bg-burgundy text-ivory">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-4 py-3 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <Link href="/themes" className="inline-flex min-h-10 items-center gap-1.5 text-sm text-ivory/85 hover:text-white">
              <ArrowLeft className="size-4" aria-hidden /> Templates
            </Link>
            <nav aria-label="Templates">
              <ul className="flex gap-1">
                {EVENT_TEMPLATES.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/themes/${t.id}?sample=${sampleId}&page=${page}`}
                      aria-current={t.id === template.id ? "page" : undefined}
                      className={`block px-2.5 py-1.5 text-sm font-semibold ${t.id === template.id ? "bg-ivory text-burgundy" : "text-ivory/85 hover:bg-ivory/10 hover:text-white"}`}
                    >
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <PalettePicker
              template={template}
              value={paletteId}
              onChange={(id) => {
                setPaletteId(id);
                remember({ palette: id });
              }}
              variant="compact"
              legend="Palette"
              name="preview-palette"
              tone="dark"
            />
            <label className="flex flex-col gap-1 text-sm font-semibold text-ivory">
              Sample event
              <select
                value={sampleId}
                onChange={(e) => {
                  setSampleId(e.target.value as SampleEventId);
                  remember({ sample: e.target.value });
                }}
                className="h-10 border border-champagne/50 bg-ivory px-2.5 text-sm font-normal text-ink"
              >
                {SAMPLE_EVENTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <Link href={orderHref} className="inline-flex h-10 items-center bg-ivory px-4 text-sm font-semibold text-burgundy hover:bg-cream">
              Choose This Template
            </Link>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 border-t border-champagne/25 px-4 sm:px-8">
          <div role="tablist" aria-label="Page" className="-mb-px flex gap-4 sm:gap-5">
            {PAGES.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={page === p.id}
                onClick={() => {
                  setPage(p.id);
                  remember({ page: p.id });
                  window.scrollTo({ top: 0 });
                }}
                className={`min-h-11 whitespace-nowrap border-b-2 text-sm font-semibold ${page === p.id ? "border-champagne text-white" : "border-transparent text-ivory/75 hover:text-white"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="hidden items-center gap-1.5 text-sm text-ivory/75 sm:flex">
            <Eye className="size-4" aria-hidden /> Sample design with demo content
          </p>
        </div>
      </div>

      <ThemeScope templateId={template.id} paletteId={palette.id} className="flex-1">
        <div role="tabpanel" aria-label={`${PAGES.find((p) => p.id === page)!.label}: ${template.name} in ${palette.name}`}>
          {page === "invitation" && <InvitationPagePreview templateId={template.id} sample={sample} />}
          {page === "upload" && <UploadPagePreview templateId={template.id} sample={sample} />}
          {page === "gallery" && <GalleryPagePreview templateId={template.id} sample={sample} />}
        </div>
      </ThemeScope>

      <section aria-labelledby="template-cta" className="bg-burgundy px-4 py-14 text-center text-ivory sm:px-8">
        <h2 id="template-cta" className="font-serif text-[2rem] leading-tight text-ivory">
          {template.name}, in <em className="italic text-champagne">{palette.name}</em>
        </h2>
        <p className="mx-auto mt-2 max-w-md text-ivory/80">Your names, date, venue and cover photo, in any of the five palettes. Every template suits every kind of event.</p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={orderHref} className="inline-flex h-12 items-center justify-center bg-ivory px-6 font-semibold text-burgundy hover:bg-cream">
            Choose This Template
          </Link>
          <Link href="/event/demo" className="inline-flex h-12 items-center justify-center border border-ivory/60 px-6 font-semibold text-ivory hover:border-ivory hover:bg-ivory/10">
            Try the working demo
          </Link>
        </div>
      </section>
    </div>
  );
}
