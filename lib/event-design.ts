// Event templates and colour palettes: the single source of truth for how a
// guest-facing event looks (invitation, upload page and shared gallery).
//
// Three general-purpose templates, each with five curated palettes. Any event
// type can use any template and any of its palettes. A selection is stored as
// two ids, e.g. { templateId: "botanical", paletteId: "botanical-sage-garden" },
// and themeStyle() turns it into CSS custom properties. Components never
// hardcode event colours: they use the normal token classes (bg-ivory,
// text-burgundy, border-line...) which an event scope re-points at the palette.
//
// This is separate from the Evermory marketing theme in app/globals.css.

import type { CSSProperties } from "react";
import { coverImages, galleryImages } from "./image-assets";
import type { EventCategory, ImageAsset } from "./types";

export type TemplateId = "botanical" | "modern" | "joyful";

export interface Palette {
  id: string;
  name: string;
  /** The five approved colours, in the order they were specified. */
  colors: [string, string, string, string, string];
  /** Botanical only: colours for the small painted details (border sprig, divider, monogram). */
  flora?: Flora;
  /** Botanical only: the watercolor arrangements recoloured for this palette. */
  florals?: Record<FloralPiece, string>;
}

/**
 * The three watercolor arrangements cut from the Botanical illustration
 * (assets/botanical/floral-frame-source.webp), with their pixel sizes so
 * layouts reserve the right shape. Rebuild with
 * `node scripts/build-botanical-florals.mjs`.
 */
export const FLORAL_PIECES = {
  /** The large top-left cluster: roses, hydrangea and trailing foliage. */
  cluster: { width: 770, height: 1033 },
  /** The small top-right spray: a rose, wax flowers and leaves. */
  spray: { width: 332, height: 389 },
  /** The bottom-right posy: one rose with hydrangea and a long sprig. */
  posy: { width: 761, height: 783 },
} as const;
export type FloralPiece = keyof typeof FLORAL_PIECES;

/** Image paths for one palette's arrangements, e.g. /images/botanical/sage-garden/cluster.webp. */
function floralSet(slug: string): Record<FloralPiece, string> {
  return { cluster: `/images/botanical/${slug}/cluster.webp`, spray: `/images/botanical/${slug}/spray.webp`, posy: `/images/botanical/${slug}/posy.webp` };
}

/**
 * Roles for the Botanical watercolor artwork. Built from the palette's own
 * colours; where a palette has no green (Dusty Rose, Lavender Bloom) the
 * foliage is a muted sage chosen to sit quietly beside it.
 */
export interface Flora {
  /** Main petal wash. */
  bloom: string;
  /** Pale outer petals and highlights. */
  bloomLight: string;
  /** Petal hearts and shading. */
  bloomDeep: string;
  leaf: string;
  leafLight: string;
  leafDeep: string;
  /** Berries, flower centres, tiny accents. */
  berry: string;
  /** Fine borders and dividers. */
  line: string;
}

export interface EventTemplate {
  id: TemplateId;
  number: string;
  name: string;
  /** One line for cards and pickers. */
  description: string;
  /** What gives the design its character. */
  elements: string[];
  /** Layout family used by the invitation, upload page and gallery. */
  style: {
    /** arch: stationery arch card. frame: thin-ruled rectangle. bubble: soft rounded card. */
    card: "arch" | "frame" | "bubble";
    /** Display face for headings: Bodoni Moda, DM Sans or Fraunces. */
    font: "serif" | "sans" | "rounded";
    /** Corner radius scale, applied to every rounded-* class inside the event. */
    radius: Record<"sm" | "md" | "lg" | "xl" | "2xl" | "3xl", string>;
  };
  /** Sample event shown first when previewing this template. */
  defaultSample: SampleEventId;
  palettes: [Palette, Palette, Palette, Palette, Palette];
}

const palette = (templateId: TemplateId, name: string, colors: Palette["colors"], flora?: Flora): Palette => {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return {
    id: `${templateId}-${slug}`,
    name,
    colors,
    flora,
    // Every Botanical palette has its own recoloured watercolor set.
    florals: templateId === "botanical" ? floralSet(slug) : undefined,
  };
};

export const EVENT_TEMPLATES: [EventTemplate, EventTemplate, EventTemplate] = [
  {
    id: "botanical",
    number: "01",
    name: "Botanical",
    description: "English garden watercolor: roses, peonies and eucalyptus framing a fine double-ruled stationery card, with generous white space.",
    elements: ["Watercolor roses and peonies", "Eucalyptus and olive", "Fine double-ruled border", "Cormorant serif with small caps"],
    style: {
      card: "arch",
      font: "serif",
      radius: { sm: "0.25rem", md: "0.5rem", lg: "0.75rem", xl: "1rem", "2xl": "1.25rem", "3xl": "1.75rem" },
    },
    defaultSample: "wedding",
    palettes: [
      // Warm cream, blush and soft greenery.
      palette("botanical", "Soft Ivory", ["#F7EDDD", "#D8C7AE", "#A8B69C", "#F0E4D7", "#440512"], {
        bloom: "#E2B3A1",
        bloomLight: "#F3E2D6",
        bloomDeep: "#B57565",
        leaf: "#8E9D82",
        leafLight: "#BCC7B0",
        leafDeep: "#5E6E55",
        berry: "#6E2A33",
        line: "#C8B38F",
      }),
      // Natural greens with warm cream roses.
      palette("botanical", "Sage Garden", ["#E8EDE5", "#A8B69C", "#667C68", "#D6C6B4", "#3D493B"], {
        bloom: "#E0CDB6",
        bloomLight: "#F3EBDF",
        bloomDeep: "#AE8F70",
        leaf: "#6F876F",
        leafLight: "#A8B69C",
        leafDeep: "#445A47",
        berry: "#3D493B",
        line: "#9DAA92",
      }),
      // Blush, muted pink and soft burgundy.
      palette("botanical", "Dusty Rose", ["#F3E5E3", "#D6A8A9", "#A77D7D", "#E5D1C4", "#56343C"], {
        bloom: "#D49FA0",
        bloomLight: "#EFD7D1",
        bloomDeep: "#9E6E6F",
        leaf: "#8E9A84",
        leafLight: "#BEC6B3",
        leafDeep: "#5E6B59",
        berry: "#56343C",
        line: "#C9A09E",
      }),
      // Lavender, muted violet and soft cream.
      palette("botanical", "Lavender Bloom", ["#F0ECF6", "#C5B6D8", "#9383B1", "#E4D9E9", "#463A57"], {
        bloom: "#BFAED6",
        bloomLight: "#ECE4F2",
        bloomDeep: "#8A78AC",
        leaf: "#8D9A8C",
        leafLight: "#C0C8BC",
        leafDeep: "#5D6B5E",
        berry: "#463A57",
        line: "#B4A6CA",
      }),
      // Pure white, warm ivory, champagne, soft sage and deep olive: white
      // garden roses with champagne hearts and eucalyptus. The small painted
      // details use champagne and sage, never white, so they show on white.
      palette("botanical", "White Garden", ["#FFFFFF", "#F5F1E9", "#D8C7AE", "#A8B69C", "#3D493B"], {
        bloom: "#E6DCCB",
        bloomLight: "#F7F2E9",
        bloomDeep: "#BFA987",
        leaf: "#8FA08A",
        leafLight: "#BCC8B6",
        leafDeep: "#56664F",
        berry: "#3D493B",
        line: "#CDBB9C",
      }),
    ],
  },
  {
    id: "modern",
    number: "02",
    name: "Modern",
    description: "Modern and formal: clean lines, thin borders, geometric details and a confident structure.",
    elements: ["Geometric shapes", "Clean lines and thin borders", "Structured layout", "Modern sans type"],
    style: {
      card: "frame",
      font: "sans",
      radius: { sm: "0", md: "0.125rem", lg: "0.125rem", xl: "0.25rem", "2xl": "0.25rem", "3xl": "0.375rem" },
    },
    defaultSample: "corporate",
    palettes: [
      palette("modern", "Monochrome", ["#FFFFFF", "#E8E8E8", "#A6A6A6", "#454545", "#171717"]),
      palette("modern", "Navy Classic", ["#F3F5F7", "#C8D2DF", "#526A84", "#263D58", "#17263B"]),
      palette("modern", "Burgundy Luxe", ["#F7EDDD", "#D9C4AA", "#A77D7D", "#440512", "#2B030C"]),
      palette("modern", "Slate Blue", ["#EEF1F4", "#B9C5D2", "#8296AA", "#536A80", "#344657"]),
      palette("modern", "Champagne", ["#FAF6EF", "#E7D8C2", "#C5AA85", "#9C8261", "#4B4035"]),
    ],
  },
  {
    id: "joyful",
    number: "03",
    name: "Joyful",
    description: "Happy and expressive: confetti, stars, little flowers and soft shapes, polished enough for any celebration.",
    elements: ["Confetti and stars", "Playful shapes and flowers", "Soft graphic patterns", "Cheerful display type"],
    style: {
      card: "bubble",
      font: "rounded",
      radius: { sm: "0.5rem", md: "0.75rem", lg: "1rem", xl: "1.25rem", "2xl": "1.75rem", "3xl": "2.25rem" },
    },
    defaultSample: "birthday",
    palettes: [
      palette("joyful", "Pastel Party", ["#FFF0E9", "#F4B6A6", "#F3D66B", "#A9C7B5", "#B7A9D6"]),
      palette("joyful", "Sunny Days", ["#FFF5D9", "#F4D06F", "#EEA36C", "#9EBE9D", "#526A55"]),
      palette("joyful", "Candy Pop", ["#FCE7F0", "#F2A7C3", "#A9B9E8", "#F3CB85", "#6B5C92"]),
      palette("joyful", "Fresh Celebration", ["#EEF5E9", "#B5D6A5", "#7EB6B0", "#F0C48C", "#4F756B"]),
      palette("joyful", "Warm Fiesta", ["#F9E7D5", "#E8A06B", "#CE735D", "#D8BB73", "#744A40"]),
    ],
  },
];

export const TEMPLATE_IDS = EVENT_TEMPLATES.map((t) => t.id);
export const ALL_PALETTES = EVENT_TEMPLATES.flatMap((t) => t.palettes.map((p) => ({ template: t, palette: p })));

/** The sample event's look: Botanical in Soft Ivory. */
export const DEFAULT_DESIGN = { templateId: "botanical" as TemplateId, paletteId: "botanical-soft-ivory" };

export function getEventTemplate(id: unknown): EventTemplate | null {
  return EVENT_TEMPLATES.find((t) => t.id === id) ?? null;
}

/** A palette that belongs to the given template, or null. */
/** Retired palette ids and the palette that replaced them, so saved events and old links keep working. */
const REPLACED_PALETTES: Record<string, string> = {
  "botanical-earthy-nature": "botanical-white-garden",
};

function currentPaletteId(paletteId: unknown): unknown {
  return typeof paletteId === "string" ? (REPLACED_PALETTES[paletteId] ?? paletteId) : paletteId;
}

export function getPalette(templateId: unknown, paletteId: unknown): Palette | null {
  const id = currentPaletteId(paletteId);
  return getEventTemplate(templateId)?.palettes.find((p) => p.id === id) ?? null;
}

/** Always returns a valid pair, falling back to the template's first palette or the default design. */
export function resolveDesign(templateId?: unknown, paletteId?: unknown): { template: EventTemplate; palette: Palette } {
  const template = getEventTemplate(templateId) ?? getEventTemplate(DEFAULT_DESIGN.templateId)!;
  const id = currentPaletteId(paletteId);
  const found = template.palettes.find((p) => p.id === id);
  return { template, palette: found ?? template.palettes[0] };
}

// ---------------------------------------------------------------------------
// Theme tokens
//
// Each palette is five colours. The roles below are worked out from them, and
// every colour used for text is darkened (never swapped) until it reaches
// WCAG AA contrast against the backgrounds it sits on, so no palette can
// produce unreadable text. Decorative colours keep their exact palette values.

export interface ThemeTokens {
  /** Page background: the palette's lightest colour. */
  bg: string;
  /** Cards and invitation surface, a touch lighter than the page. */
  surface: string;
  /** Inputs and photo mats. */
  card: string;
  /** Alternate band / placeholder. */
  paper: string;
  /** Soft tint for wells and selected states. */
  soft: string;
  /** Hairlines and borders. */
  line: string;
  /** Headings, primary buttons. At least 4.5:1 on bg, surface and soft. */
  heading: string;
  /** Primary button hover. */
  headingDeep: string;
  /** Body text. At least 7:1 on bg and surface. */
  ink: string;
  /** Secondary text. At least 4.5:1 on bg, surface and soft. */
  muted: string;
  /** Accent text (eyebrows, links). At least 4.5:1 on bg, surface and soft. */
  accent: string;
  /** Text on a heading-coloured button. At least 4.5:1. */
  onHeading: string;
  /** Decorative colours straight from the palette (illustrations, confetti, frames). */
  decor: [string, string, string, string];
}

type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex([r, g, b]: RGB): string {
  return `#${[r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/** Mixes a toward b; amount 0 = a, 1 = b. */
export function mix(a: string, b: string, amount: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * amount) as RGB);
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Darkens a colour in small steps until it reaches `min` contrast against every background. */
function readableOn(color: string, backgrounds: string[], min: number): string {
  let out = color;
  for (let step = 0; step < 40 && backgrounds.some((bg) => contrastRatio(out, bg) < min); step++) {
    out = mix(out, "#000000", 0.06);
  }
  return out;
}

function saturation(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
}

export function themeTokens(p: Palette): ThemeTokens {
  const byLight = [...p.colors].sort((a, b) => luminance(b) - luminance(a));
  const bg = byLight[0];
  const darkest = byLight[4];
  const middle = byLight.slice(1, 4);
  const surface = mix(bg, "#FFFFFF", 0.55);
  const soft = mix(byLight[1], bg, 0.55);
  const paper = mix(byLight[1], bg, 0.7);
  const line = mix(byLight[1], bg, 0.25);
  const textBackgrounds = [bg, surface, soft, paper];

  const heading = readableOn(darkest, textBackgrounds, 4.5);
  // The deepest middle tone carries accents (eyebrows, links), darkened only as
  // far as needed, so it keeps its hue. Near-grey middles fall back to the darkest.
  const accentBase = [...middle].sort((a, b) => luminance(a) - luminance(b)).find((c) => saturation(c) > 0.12) ?? darkest;
  const accent = readableOn(accentBase, textBackgrounds, 4.5);
  const ink = readableOn(mix(darkest, "#1C1A1A", 0.55), textBackgrounds, 7);
  const muted = readableOn(mix(heading, bg, 0.3), textBackgrounds, 4.6);
  const onHeading = contrastRatio(bg, heading) >= 4.5 ? mix(bg, "#FFFFFF", 0.5) : "#FFFFFF";

  return {
    bg,
    surface,
    card: mix(bg, "#FFFFFF", 0.8),
    paper,
    soft,
    line,
    heading,
    headingDeep: mix(heading, "#000000", 0.2),
    ink,
    muted,
    accent,
    onHeading,
    decor: decorColors(p.colors, bg),
  };
}

/**
 * The four non-background colours for artwork, in palette order, with any
 * colour too close to the background to be seen moved to the end.
 */
function decorColors(colors: Palette["colors"], bg: string): ThemeTokens["decor"] {
  const others = colors.filter((c) => c !== bg);
  const visible = others.filter((c) => contrastRatio(c, bg) >= 1.3);
  const faint = others.filter((c) => contrastRatio(c, bg) < 1.3);
  return [...visible, ...faint].slice(0, 4) as ThemeTokens["decor"];
}

/**
 * Each template has its own type: Botanical is stationery (Cormorant Garamond
 * with a script accent), Modern is architectural (Jost throughout), Joyful is
 * expressive (Fraunces with its soft axis). None of them uses the Evermory
 * marketing faces, so an event never looks like the Evermory site.
 */
const FONT_STACK = {
  serif: { display: "var(--font-cormorant), ui-serif, Georgia, serif", body: "var(--font-instrument), ui-sans-serif, system-ui, sans-serif" },
  sans: { display: "var(--font-jost), ui-sans-serif, system-ui, sans-serif", body: "var(--font-jost), ui-sans-serif, system-ui, sans-serif" },
  rounded: { display: "var(--font-fraunces), ui-serif, Georgia, serif", body: "var(--font-instrument), ui-sans-serif, system-ui, sans-serif" },
} as const;

/**
 * CSS custom properties for an event scope. They re-point the brand colour
 * tokens (so every bg-ivory / text-burgundy inside follows the palette), set
 * the corner radius scale and the display and body fonts, and expose the
 * palette for artwork: --ev-c1 to --ev-c5 are the five approved colours in
 * their given order, --ev-decor-1 to --ev-decor-4 the visible ones.
 */
export function themeStyle(template: EventTemplate, p: Palette): CSSProperties {
  const t = themeTokens(p);
  const vars: Record<string, string> = {
    "--color-ivory": t.bg,
    "--color-cream": t.surface,
    "--color-card": t.card,
    "--color-paper": t.paper,
    "--color-petal": t.soft,
    "--color-blush": t.soft,
    "--color-line": t.line,
    "--color-burgundy": t.heading,
    "--color-oxblood": t.heading,
    "--color-wine": t.headingDeep,
    "--color-ink": t.ink,
    "--color-muted": t.muted,
    "--color-rosewood": t.accent,
    "--color-rose": t.decor[1],
    "--color-champagne": t.decor[0],
    "--ev-on-heading": t.onHeading,
    "--ev-decor-1": t.decor[0],
    "--ev-decor-2": t.decor[1],
    "--ev-decor-3": t.decor[2],
    "--ev-decor-4": t.decor[3],
    "--ev-font-display": FONT_STACK[template.style.font].display,
    "--ev-font-body": FONT_STACK[template.style.font].body,
  };
  p.colors.forEach((color, i) => (vars[`--ev-c${i + 1}`] = color));
  // Botanical watercolor roles: --bf-bloom, --bf-leaf-deep, --bf-line...
  if (p.flora) {
    for (const [role, color] of Object.entries(p.flora)) vars[`--bf-${role.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`] = color;
  }
  // Botanical watercolor arrangements: --bf-art-cluster, --bf-art-spray, --bf-art-posy.
  if (p.florals) {
    for (const [piece, src] of Object.entries(p.florals)) vars[`--bf-art-${piece}`] = `url("${src}")`;
  }
  for (const [size, value] of Object.entries(template.style.radius)) vars[`--radius-${size}`] = value;
  return vars as CSSProperties;
}

// ---------------------------------------------------------------------------
// Wording by event type. The template decides the look; the event type only
// decides the words above the headline.

export const EVENT_COPY: Record<EventCategory, { label: string; invitationLabel: string; headline: "hosts" | "name" }> = {
  wedding: { label: "Wedding", invitationLabel: "The wedding of", headline: "hosts" },
  "annual-dinner": { label: "Corporate event", invitationLabel: "You are invited to", headline: "name" },
  birthday: { label: "Birthday", invitationLabel: "Come celebrate", headline: "name" },
  "special-event": { label: "Special event", invitationLabel: "Welcome to", headline: "name" },
};

export const CATEGORY_LABELS: Record<EventCategory, string> = Object.fromEntries(
  Object.entries(EVENT_COPY).map(([k, v]) => [k, v.label]),
) as Record<EventCategory, string>;

// ---------------------------------------------------------------------------
// Sample events for template previews. Any template can show any of them.

export type SampleEventId = "wedding" | "birthday" | "corporate" | "family";

export interface SampleEvent {
  id: SampleEventId;
  label: string;
  category: EventCategory;
  name: string;
  hosts: string;
  date: string;
  venue: string;
  welcomeMessage: string;
  cover: ImageAsset;
  samples: { image: ImageAsset; caption: string; guestName: string }[];
}

export const SAMPLE_EVENTS: SampleEvent[] = [
  {
    id: "wedding",
    label: "Wedding",
    category: "wedding",
    name: "Aisyah & Daniel's Wedding",
    hosts: "Aisyah & Daniel",
    date: "2026-10-24",
    venue: "Laman Seri Garden Hall, Kuala Lumpur",
    welcomeMessage: "We're so glad you're here. Help us remember this beautiful day.",
    cover: coverImages.wedding,
    samples: [
      { image: galleryImages.firstLook, caption: "The second he turned around.", guestName: "Hafiz" },
      { image: galleryImages.bouquetDetail, caption: "Blush, ivory and a little eucalyptus.", guestName: "Mei Ling" },
      { image: galleryImages.goldenHour, caption: "Golden hour, unposed.", guestName: "Farah" },
      { image: galleryImages.ringExchange, caption: "Hands shaking, both of them. Perfect.", guestName: "Aunty Rosnah" },
      { image: galleryImages.kompangArrival, caption: "The kompang team arrived and the whole hall stood up.", guestName: "Adam" },
      { image: galleryImages.handwrittenNote, caption: "Our table wrote you a note. Read it later.", guestName: "Table 7" },
    ],
  },
  {
    id: "birthday",
    label: "Birthday",
    category: "birthday",
    name: "Hana Turns Thirty",
    hosts: "Hana's friends",
    date: "2026-11-14",
    venue: "The Rooftop, Bangsar",
    welcomeMessage: "Thirty looks good on her. Add your favourite photo and a birthday wish.",
    cover: coverImages.birthday,
    samples: [
      { image: galleryImages.cakeCutting, caption: "Make a wish! (She wished for more cake.)", guestName: "Iman" },
      { image: galleryImages.friendsLaughing, caption: "The group chat, finally in one place.", guestName: "Arjun" },
      { image: galleryImages.littleGuests, caption: "Youngest guests, loudest singers.", guestName: "Ruth" },
      { image: galleryImages.sparklerExit, caption: "Thirty candles was a fire hazard, so: sparklers.", guestName: "Dev" },
      { image: galleryImages.gardenFlorals, caption: "Hana picked every flower herself. Of course she did.", guestName: "Mei" },
      { image: galleryImages.goldenHour, caption: "Rooftop at seven. Best light of the year.", guestName: "Sofia" },
    ],
  },
  {
    id: "corporate",
    label: "Corporate",
    category: "annual-dinner",
    name: "Halcyon Group Annual Dinner 2026",
    hosts: "Halcyon Group",
    date: "2026-12-05",
    venue: "Grand Ballroom, Kuala Lumpur",
    welcomeMessage: "Thank you for an extraordinary year. Share the moments that made tonight.",
    cover: coverImages.annualDinner,
    samples: [
      { image: galleryImages.candlelitTable, caption: "Finance team, best dressed table. Again.", guestName: "Wei Jie" },
      { image: galleryImages.firstDance, caption: "Rookie of the Year speech, no notes.", guestName: "Shalini" },
      { image: galleryImages.sparklerExit, caption: "Closing toast to 2027.", guestName: "Marcus" },
      { image: galleryImages.friendsLaughing, caption: "The design team, five minutes after the awards.", guestName: "Aina" },
      { image: galleryImages.cakeCutting, caption: "Twenty years of Halcyon. Twenty-layer cake.", guestName: "Ravi" },
      { image: galleryImages.handwrittenNote, caption: "Thank-you cards from the interns. Keep these.", guestName: "HR team" },
    ],
  },
  {
    id: "family",
    label: "Family",
    category: "special-event",
    name: "The Lim Family Reunion",
    hosts: "The Lim Family",
    date: "2026-12-20",
    venue: "Kampung Hulu Community Hall, Melaka",
    welcomeMessage: "Four generations under one roof. Help us capture it.",
    cover: coverImages.specialEvents,
    samples: [
      { image: galleryImages.familyPortrait, caption: "All 43 of us. Took a while.", guestName: "Ah Kong" },
      { image: galleryImages.grandparents, caption: "Ma and Pa, sixty years on.", guestName: "Grace" },
      { image: galleryImages.handwrittenNote, caption: "Recipes passed down, written out.", guestName: "Jun" },
      { image: galleryImages.littleGuests, caption: "The cousins found the karaoke machine.", guestName: "Siew Lan" },
      { image: galleryImages.candlelitTable, caption: "Dinner for forty-three, somehow.", guestName: "Uncle Boon" },
      { image: galleryImages.friendsLaughing, caption: "Same jokes as 1998. Still funny.", guestName: "Kelvin" },
    ],
  },
];

export function getSampleEvent(id: unknown): SampleEvent | null {
  return SAMPLE_EVENTS.find((s) => s.id === id) ?? null;
}
