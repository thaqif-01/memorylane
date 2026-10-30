// Event-specific looks for the guest pages. These are variations inside the
// Evermory brand (same logo, same type families), not separate brands. Every
// theme reuses components/event/event-invitation.tsx; only styling changes.

import { coverImages, galleryImages } from "./image-assets";
import type { EventCategory, ImageAsset } from "./types";

export type ThemeOrnament = "botanical" | "rule" | "confetti" | "dot";

export interface EventTheme {
  category: EventCategory;
  slug: string;
  label: string;
  summary: string;
  ornament: ThemeOrnament;
  /** Line above the headline, e.g. "The wedding of". */
  invitationLabel: string;
  /** Rose sprays and a stationery border around the invitation card. */
  botanicals: boolean;
  /** Weddings lead with the couple's names; other events with the event title. */
  headline: "hosts" | "name";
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
  /** Sample content shown only on the /themes preview pages. */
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
    summary: "Burgundy and cream, romantic and invitation-like.",
    ornament: "botanical",
    invitationLabel: "The wedding of",
    headline: "hosts",
    botanicals: true,
    classes: {
      page: "bg-ivory text-ink",
      heading: "font-serif font-normal text-burgundy",
      eyebrow: "font-serif italic text-wine",
      muted: "text-muted",
      accent: "text-wine",
      rule: "border-line",
      // The shadow lifts the invitation card over the cover photo.
      surface: "bg-card shadow-soft",
      primaryButton: "bg-maroon text-cream hover:bg-burgundy rounded-lg",
      secondaryButton: "border border-burgundy/70 bg-cream/40 text-burgundy hover:bg-cream rounded-lg",
      coverFade: "from-ivory via-ivory/10 to-transparent",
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
    summary: "Dark burgundy, formal and composed.",
    ornament: "rule",
    invitationLabel: "You are invited to",
    headline: "name",
    botanicals: false,
    classes: {
      page: "bg-burgundy text-cream",
      heading: "font-serif font-medium uppercase tracking-[0.04em] text-cream",
      eyebrow: "font-sans text-sm font-bold uppercase tracking-[0.12em] text-[#D8C2A0]",
      muted: "text-cream/80",
      accent: "text-[#D8C2A0]",
      rule: "border-cream/15",
      surface: "bg-[#4a0613] border border-cream/10",
      primaryButton: "bg-cream text-burgundy hover:bg-ivory rounded-md",
      secondaryButton: "border border-cream/45 text-cream hover:bg-cream/10 rounded-md",
      coverFade: "from-burgundy via-burgundy/30 to-transparent",
      radius: "rounded-md",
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
    summary: "Warm cream with soft celebratory colour.",
    ornament: "confetti",
    invitationLabel: "Come celebrate",
    headline: "name",
    botanicals: false,
    classes: {
      page: "bg-[#fcf2e8] text-ink",
      heading: "font-serif font-semibold italic text-wine",
      eyebrow: "font-sans text-sm font-bold text-[#a8423c]",
      muted: "text-muted",
      accent: "text-[#a8423c]",
      rule: "border-[#ecd3c4]",
      surface: "bg-white border border-[#f0dbcf]",
      primaryButton: "bg-wine text-cream hover:bg-maroon rounded-full",
      secondaryButton: "border border-wine/60 bg-white/60 text-wine hover:bg-[#f8e3da] rounded-full",
      coverFade: "from-[#fcf2e8] via-[#fcf2e8]/10 to-transparent",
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
    summary: "Neutral and modern, ready for any gathering.",
    ornament: "dot",
    invitationLabel: "Welcome to",
    headline: "name",
    botanicals: true,
    classes: {
      page: "bg-[#f5f1eb] text-ink",
      heading: "font-serif font-normal text-burgundy",
      eyebrow: "font-sans text-sm font-bold text-wine",
      muted: "text-muted",
      accent: "text-wine",
      rule: "border-[#ddd3c8]",
      surface: "bg-white border border-[#e4dbd0]",
      primaryButton: "bg-burgundy text-cream hover:bg-maroon rounded-md",
      secondaryButton: "border border-burgundy/45 text-burgundy hover:bg-white rounded-md",
      coverFade: "from-[#f5f1eb] via-[#f5f1eb]/10 to-transparent",
      radius: "rounded-lg",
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
  "annual-dinner": "Corporate annual dinner",
  birthday: "Birthday",
  "special-event": "Special event",
};
