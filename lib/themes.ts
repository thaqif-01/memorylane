// Visual themes for the guest-facing event pages. Each theme reuses the same
// page structure (components/event/EventInvitation.tsx) and only swaps styling.

import { coverImages, galleryImages } from "./image-assets";
import type { EventCategory, ImageAsset } from "./types";

export type ThemeOrnament = "floral" | "rule" | "confetti" | "grid";

export interface EventTheme {
  category: EventCategory;
  slug: string;
  label: string;
  summary: string;
  ornament: ThemeOrnament;
  classes: {
    page: string;
    heading: string;
    eyebrow: string;
    muted: string;
    accent: string;
    rule: string;
    surface: string;
    primaryButton: string;
    secondaryButton: string;
    coverFade: string;
    radius: string;
  };
  /** Content used only on the /themes preview pages. */
  preview: {
    name: string;
    hosts: string;
    date: string;
    venue: string;
    welcomeMessage: string;
    cover: ImageAsset;
    samples: { image: ImageAsset; caption: string; guestName: string }[];
  };
}

export const THEMES: Record<EventCategory, EventTheme> = {
  wedding: {
    category: "wedding",
    slug: "wedding",
    label: "Wedding",
    summary: "Elegant ivory, champagne and soft floral linework.",
    ornament: "floral",
    classes: {
      page: "bg-ivory text-charcoal",
      heading: "font-serif font-normal",
      eyebrow: "font-sans text-xs uppercase tracking-[0.28em] text-champagne-deep",
      muted: "text-muted",
      accent: "text-champagne-deep",
      rule: "border-line",
      surface: "bg-white/70 border border-line",
      primaryButton: "bg-charcoal text-ivory hover:bg-ink rounded-full",
      secondaryButton: "border border-charcoal/20 text-charcoal hover:bg-white rounded-full",
      coverFade: "from-ivory via-ivory/30 to-transparent",
      radius: "rounded-2xl",
    },
    preview: {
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
      ],
    },
  },
  "annual-dinner": {
    category: "annual-dinner",
    slug: "annual-dinner",
    label: "Corporate Annual Dinner",
    summary: "Sophisticated charcoal with muted gold and confident type.",
    ornament: "rule",
    classes: {
      page: "bg-[#161514] text-[#F2EDE3]",
      heading: "font-serif font-medium uppercase tracking-[0.06em]",
      eyebrow: "font-sans text-xs uppercase tracking-[0.32em] text-[#C2A56E]",
      muted: "text-[#A9A194]",
      accent: "text-[#C2A56E]",
      rule: "border-white/12",
      surface: "bg-white/[0.04] border border-white/10",
      primaryButton: "bg-[#C2A56E] text-[#161514] hover:bg-[#D3B984] rounded-sm",
      secondaryButton: "border border-white/25 text-[#F2EDE3] hover:bg-white/5 rounded-sm",
      coverFade: "from-[#161514] via-[#161514]/40 to-transparent",
      radius: "rounded-sm",
    },
    preview: {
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
      ],
    },
  },
  birthday: {
    category: "birthday",
    slug: "birthday",
    label: "Birthday",
    summary: "Joyful, colourful and modern, with playful confetti accents.",
    ornament: "confetti",
    classes: {
      page: "bg-[#FFF8EF] text-[#2B2340]",
      heading: "font-fun font-extrabold tracking-tight",
      eyebrow: "font-fun text-sm font-semibold text-[#E5574F]",
      muted: "text-[#6B6280]",
      accent: "text-[#E5574F]",
      rule: "border-[#2B2340]/10",
      surface: "bg-white border-2 border-[#2B2340]/8",
      primaryButton: "bg-[#E5574F] text-white hover:bg-[#D2463F] rounded-full",
      secondaryButton: "border-2 border-[#2B2340] text-[#2B2340] hover:bg-[#FFD166] rounded-full",
      coverFade: "from-[#FFF8EF] via-[#FFF8EF]/30 to-transparent",
      radius: "rounded-3xl",
    },
    preview: {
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
      ],
    },
  },
  "special-event": {
    category: "special-event",
    slug: "special-event",
    label: "Special Event",
    summary: "Neutral, flexible and contemporary for any gathering.",
    ornament: "grid",
    classes: {
      page: "bg-[#F4F3F0] text-[#1F2321]",
      heading: "font-sans font-semibold tracking-tight",
      eyebrow: "font-sans text-xs font-medium uppercase tracking-[0.2em] text-sage-deep",
      muted: "text-[#5F6662]",
      accent: "text-sage-deep",
      rule: "border-[#1F2321]/10",
      surface: "bg-white border border-[#1F2321]/10",
      primaryButton: "bg-[#1F2321] text-white hover:bg-black rounded-lg",
      secondaryButton: "border border-[#1F2321]/25 text-[#1F2321] hover:bg-white rounded-lg",
      coverFade: "from-[#F4F3F0] via-[#F4F3F0]/30 to-transparent",
      radius: "rounded-xl",
    },
    preview: {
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
      ],
    },
  },
};

export const THEME_LIST = Object.values(THEMES);

export function themeBySlug(slug: string): EventTheme | undefined {
  return THEME_LIST.find((theme) => theme.slug === slug);
}

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  wedding: "Wedding",
  "annual-dinner": "Annual dinner",
  birthday: "Birthday",
  "special-event": "Special event",
};
