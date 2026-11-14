import type { ReactNode } from "react";
import { resolveDesign, themeStyle, type TemplateId } from "@/lib/event-design";

/**
 * Applies an event template and palette to everything inside: colours, corner
 * radii and fonts, as CSS custom properties (see themeStyle in
 * lib/event-design.ts). Unknown ids fall back to a valid design.
 *
 * It is also a size container: the template layouts use container breakpoints
 * (@xl, @3xl, @5xl), so the same page lays out as a phone inside a 390px
 * preview and as a desktop page in a full browser window.
 */
export function ThemeScope({
  templateId,
  paletteId,
  className = "",
  children,
}: {
  templateId: TemplateId | string;
  paletteId: string;
  className?: string;
  children: ReactNode;
}) {
  const { template, palette } = resolveDesign(templateId, paletteId);
  return (
    <div data-event-theme={template.id} data-palette={palette.id} style={themeStyle(template, palette)} className={`@container bg-ivory text-ink ${className}`}>
      {children}
    </div>
  );
}

/** Button and label classes for the template previews' own controls. */
export function templateClasses(templateId: TemplateId) {
  const joyful = templateId === "joyful";
  const modern = templateId === "modern";
  return {
    eyebrow: modern
      ? "text-[0.68rem] font-medium uppercase tracking-[0.3em] text-rosewood"
      : joyful
        ? "font-display text-lg italic text-rosewood"
        : "font-calligraphy text-[1.7rem] leading-none text-rosewood",
    primaryButton: `bg-burgundy text-[var(--ev-on-heading)] hover:bg-wine ${joyful ? "rounded-full" : modern ? "rounded-none uppercase tracking-[0.18em] text-[0.8rem]" : "rounded-sm uppercase tracking-[0.16em] text-[0.8rem]"}`,
    secondaryButton: `border border-burgundy/45 bg-transparent text-burgundy hover:bg-petal ${joyful ? "rounded-full border-2" : modern ? "rounded-none uppercase tracking-[0.18em] text-[0.8rem]" : "rounded-sm uppercase tracking-[0.16em] text-[0.8rem]"}`,
  };
}
