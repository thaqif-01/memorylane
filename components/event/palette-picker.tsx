"use client";

import { Check } from "lucide-react";
import { useId } from "react";
import { preload } from "react-dom";
import type { EventTemplate, Palette } from "@/lib/event-design";

/**
 * Starts loading every palette's watercolor florals the moment someone shows
 * interest in the picker (hover, touch or keyboard focus), so a palette switch
 * swaps the flowers immediately instead of waiting for the download.
 */
function warmFlorals(template: EventTemplate) {
  for (const p of template.palettes) for (const src of Object.values(p.florals ?? {})) preload(src, { as: "image", fetchPriority: "low" });
}

/** The five colors of a palette as a row of swatches. */
export function PaletteSwatches({ palette, className = "", size = "md" }: { palette: Palette; className?: string; size?: "sm" | "md" }) {
  const dot = size === "sm" ? "size-3.5" : "size-5";
  return (
    <span aria-hidden className={`inline-flex ${className}`}>
      {palette.colors.map((color, i) => (
        <span key={i} className={`${dot} rounded-full border border-black/10 ${i ? "-ml-1" : ""}`} style={{ background: color }} />
      ))}
    </span>
  );
}

/**
 * Choose one of a template's five palettes. Real radio inputs, so it works
 * with the keyboard (arrow keys) and screen readers.
 *
 * list:    palette name and five swatches per option (order form, dashboard)
 * compact: five round chips, the chosen name shown beside them (cards, toolbars)
 */
export function PalettePicker({
  template,
  value,
  onChange,
  variant = "list",
  legend = "Color palette",
  hideLegend = false,
  name,
  tone = "light",
}: {
  template: EventTemplate;
  value: string;
  onChange: (paletteId: string) => void;
  variant?: "list" | "compact";
  legend?: string;
  hideLegend?: boolean;
  /** Radio group name; defaults to a unique id. */
  name?: string;
  /** dark: for use on a burgundy surface. */
  tone?: "light" | "dark";
}) {
  const autoName = useId();
  const group = name ?? `palette-${autoName}`;
  const selected = template.palettes.find((p) => p.id === value) ?? template.palettes[0];
  const warm = { onPointerEnter: () => warmFlorals(template), onTouchStart: () => warmFlorals(template), onFocus: () => warmFlorals(template) };

  if (variant === "compact") {
    return (
      <fieldset className="min-w-0" {...warm}>
        <legend className={hideLegend ? "sr-only" : `text-sm font-semibold ${tone === "dark" ? "text-ivory" : "text-ink"}`}>
          {legend}: <span className="font-normal">{selected.name}</span>
        </legend>
        <div className={`flex flex-wrap items-center gap-2 ${hideLegend ? "" : "mt-2"}`}>
          {template.palettes.map((p) => {
            const active = p.id === selected.id;
            return (
              <label key={p.id} className="relative cursor-pointer" title={p.name}>
                <input type="radio" name={group} value={p.id} checked={active} onChange={() => onChange(p.id)} className="peer sr-only" />
                <span
                  className={`block size-9 rounded-full border-2 p-[3px] transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${
                    tone === "dark" ? "peer-focus-visible:outline-champagne" : "peer-focus-visible:outline-rosewood"
                  } ${
                    active
                      ? tone === "dark"
                        ? "border-ivory"
                        : "border-burgundy"
                      : tone === "dark"
                        ? "border-transparent hover:border-ivory/40"
                        : "border-transparent hover:border-line"
                  }`}
                >
                  <span
                    className="block size-full rounded-full border border-black/10"
                    style={{ background: `conic-gradient(${p.colors.map((c, i) => `${c} ${i * 72}deg ${(i + 1) * 72}deg`).join(", ")})` }}
                  />
                </span>
                <span className="sr-only">{p.name}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    );
  }

  return (
    <fieldset className="min-w-0" {...warm}>
      <legend className={hideLegend ? "sr-only" : "text-[0.95rem] font-semibold text-ink"}>{legend}</legend>
      <div className={`grid gap-2 sm:grid-cols-2 ${hideLegend ? "" : "mt-2"}`}>
        {template.palettes.map((p) => {
          const active = p.id === selected.id;
          return (
            <label
              key={p.id}
              className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 border bg-card px-3.5 py-2.5 transition-colors focus-within:ring-2 focus-within:ring-rosewood/40 ${
                active ? "border-burgundy ring-1 ring-burgundy" : "border-line hover:border-rosewood/60"
              }`}
            >
              <input type="radio" name={group} value={p.id} checked={active} onChange={() => onChange(p.id)} className="sr-only" />
              <span className="min-w-0">
                <span className="block text-[0.95rem] font-semibold leading-tight text-ink">{p.name}</span>
                <PaletteSwatches palette={p} size="sm" className="mt-1.5" />
              </span>
              <span
                aria-hidden
                className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${active ? "border-burgundy bg-burgundy text-ivory" : "border-line bg-card"}`}
              >
                {active && <Check className="size-3.5" strokeWidth={3} />}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
