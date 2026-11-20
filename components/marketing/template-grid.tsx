"use client";

import Link from "next/link";
import { useState } from "react";
import { LivePhone } from "@/components/event/live-phone";
import { PalettePicker, PaletteSwatches } from "@/components/event/palette-picker";
import { GalleryPagePreview, InvitationPagePreview, UploadPagePreview } from "@/components/event/template-pages";
import { ThemeScope } from "@/components/event/theme-scope";
import { EVENT_TEMPLATES, getSampleEvent, type EventTemplate } from "@/lib/event-design";

/**
 * The template's world: its own background with three live phones (upload
 * page, invitation, gallery) rendered in the chosen palette.
 */
function TemplateStage({ template, paletteId }: { template: EventTemplate; paletteId: string }) {
  const sample = getSampleEvent(template.defaultSample)!;
  return (
    <ThemeScope templateId={template.id} paletteId={paletteId} className={`cv-auto relative overflow-hidden bg-paper [--cv-h:36rem] ${template.id === "modern" ? "ev-columns" : template.id === "joyful" ? "ev-dots" : ""}`}>
      <div className="relative flex min-h-[33rem] items-end justify-center px-4 pt-10 sm:min-h-[36rem]">
        <div className="relative flex items-end justify-center">
          <LivePhone width={196} label={`${template.name} upload page`} className="relative z-0 -mr-14 mb-6 hidden -rotate-[5deg] sm:block">
            <UploadPagePreview templateId={template.id} sample={sample} frame />
          </LivePhone>
          <LivePhone width={244} label={`${template.name} invitation page`} className="relative z-10 -mb-16 sm:-mb-10">
            <InvitationPagePreview templateId={template.id} sample={sample} frame />
          </LivePhone>
          <LivePhone width={196} label={`${template.name} gallery page`} scroll={300} className="relative z-0 -ml-14 mb-6 hidden rotate-[5deg] sm:block">
            <GalleryPagePreview templateId={template.id} sample={sample} frame />
          </LivePhone>
        </div>
      </div>
    </ThemeScope>
  );
}

function TemplateDetails({ template, paletteId, onPalette }: { template: EventTemplate; paletteId: string; onPalette: (id: string) => void }) {
  return (
    <div>
      <h3 className="font-serif text-[2.4rem] leading-none sm:text-[2.9rem]">{template.name}</h3>
      <p className="mt-4 max-w-md text-[1.05rem] leading-relaxed text-ink">{template.description}</p>
      <p className="mt-3 max-w-md text-muted">Works for weddings, birthdays, corporate dinners, anniversaries and family gatherings.</p>
      <div className="mt-7">
        <PalettePicker template={template} value={paletteId} onChange={onPalette} legend="Choose a palette" name={`palette-${template.id}`} />
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link href={`/order?template=${template.id}&palette=${paletteId}`} className="inline-flex h-12 items-center bg-burgundy px-6 font-semibold text-ivory hover:bg-wine">
          Choose This Template
        </Link>
        <Link href={`/themes/${template.id}?palette=${paletteId}`} className="inline-flex h-12 items-center border border-burgundy/40 px-6 font-semibold text-burgundy hover:bg-petal">
          Preview all pages
        </Link>
      </div>
    </div>
  );
}

/**
 * The three templates with large live previews. "tabs" shows one template at
 * a time (homepage); "stack" shows all three (the /themes page).
 */
export function TemplateGrid({ mode = "stack" }: { mode?: "tabs" | "stack" }) {
  const [palettes, setPalettes] = useState<Record<string, string>>(() => Object.fromEntries(EVENT_TEMPLATES.map((t) => [t.id, t.palettes[0].id])));
  const [active, setActive] = useState(EVENT_TEMPLATES[0].id);
  const setPalette = (templateId: string) => (paletteId: string) => setPalettes((p) => ({ ...p, [templateId]: paletteId }));

  if (mode === "tabs") {
    const template = EVENT_TEMPLATES.find((t) => t.id === active)!;
    return (
      <div>
        {/* A segmented control: the chosen template is a filled burgundy pill. */}
        <div role="tablist" aria-label="Templates" className="grid grid-cols-3 gap-1 rounded-full border border-line bg-cream p-1 sm:inline-grid">
          {EVENT_TEMPLATES.map((t) => {
            const selected = t.id === active;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={selected}
                aria-controls="template-panel"
                onClick={() => setActive(t.id)}
                className={`flex min-h-12 items-center justify-center gap-2.5 rounded-full px-3 font-serif text-[1.1rem] transition-all duration-300 sm:px-6 sm:text-[1.35rem] ${
                  selected ? "bg-burgundy text-ivory shadow-[0_6px_16px_-8px_rgb(68_5_18/0.6)]" : "text-ink hover:bg-petal"
                }`}
              >
                {t.name}
                <span className={`hidden rounded-full p-0.5 sm:inline-flex ${selected ? "bg-ivory/90" : ""}`}>
                  <PaletteSwatches palette={t.palettes.find((p) => p.id === palettes[t.id])!} size="sm" />
                </span>
              </button>
            );
          })}
        </div>
        <div id="template-panel" role="tabpanel" aria-labelledby={`tab-${template.id}`} className="mt-10 grid items-center gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <TemplateStage template={template} paletteId={palettes[template.id]} />
          <TemplateDetails template={template} paletteId={palettes[template.id]} onPalette={setPalette(template.id)} />
        </div>
      </div>
    );
  }

  return (
    <ul className="space-y-24 lg:space-y-32">
      {EVENT_TEMPLATES.map((template, i) => (
        <li key={template.id} className="grid items-center gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <div className={i % 2 ? "lg:order-2" : ""}>
            <TemplateStage template={template} paletteId={palettes[template.id]} />
          </div>
          <div className={i % 2 ? "lg:order-1" : ""}>
            <TemplateDetails template={template} paletteId={palettes[template.id]} onPalette={setPalette(template.id)} />
          </div>
        </li>
      ))}
    </ul>
  );
}
