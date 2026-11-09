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
  /** Marketing details for the three ready-made templates; absent for themes not offered as templates. */
  template?: {
    number: string;
    name: string;
    bestFor: string;
    mood: string;
    palette: { name: string; hex: string }[];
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
    summary: "Ivory, sage and champagne with elegant floral details.",
    ornament: "botanical",
    invitationLabel: "The wedding of",
    headline: "hosts",
    botanicals: true,
    template: {
      number: "01",
      name: "Botanical Elegance",
      bestFor: "Weddings and engagements",
      mood: "Ivory, sage and champagne, with fine floral details and an invitation-style card.",
      palette: [
        { name: "Ivory", hex: "#F7F4EC" },
        { name: "Sage", hex: "#A8B8A8" },
        { name: "Champagne", hex: "#DCC9A6" },
      ],
    },
    classes: {
      // Its own ivory, sage and champagne palette, independent of the
      // Evermory brand colours, so a customer wedding never turns burgundy.
      page: "bg-[#f7f4ec] text-[#2d3430]",
      heading: "font-serif font-normal text-[#3d5244]",
      eyebrow: "font-serif italic text-[#56695b]",
      muted: "text-[#5c675f]",
      accent: "text-[#56695b]",
      rule: "border-[#dcd5c3]",
      // The shadow lifts the invitation card over the cover photo.
      surface: "bg-white shadow-[0_1px_2px_rgb(45_52_48/0.05),0_12px_30px_-16px_rgb(45_52_48/0.22)]",
      primaryButton: "bg-[#3d5244] text-white hover:bg-[#2f4136] rounded-lg",
      secondaryButton: "border border-[#cfb98f] bg-[#f8f2e7] text-[#3d5244] hover:bg-[#f1e7d5] rounded-lg",
      coverFade: "from-[#f7f4ec] via-[#f7f4ec]/10 to-transparent",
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
    summary: "Navy, white and silver, modern and professional.",
    ornament: "rule",
    invitationLabel: "You are invited to",
    headline: "name",
    botanicals: false,
    template: {
      number: "02",
      name: "Modern Signature",
      bestFor: "Corporate events and annual dinners",
      mood: "Navy, white and silver, with clean type and a composed, professional layout.",
      palette: [
        { name: "Navy", hex: "#16233B" },
        { name: "White", hex: "#FFFFFF" },
        { name: "Silver", hex: "#C0C7D2" },
      ],
    },
    classes: {
      page: "bg-[#16233b] text-[#e8ecf2]",
      heading: "font-sans font-bold tracking-[-0.01em] text-white",
      eyebrow: "font-sans text-xs font-bold uppercase tracking-[0.24em] text-[#c0c7d2]",
      muted: "text-[#c3cad5]",
      accent: "text-white",
      rule: "border-white/15",
      surface: "bg-[#1d2c47] border border-[#c0c7d2]/25",
      primaryButton: "bg-white text-[#16233b] hover:bg-[#e6e9ee] rounded-md",
      secondaryButton: "border border-[#c0c7d2]/60 text-white hover:bg-white/10 rounded-md",
      coverFade: "from-[#16233b] via-[#16233b]/30 to-transparent",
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
    summary: "Pastel and warm colours, friendly and playful.",
    ornament: "confetti",
    invitationLabel: "Come celebrate",
    headline: "name",
    botanicals: false,
    template: {
      number: "03",
      name: "Joyful Moments",
      bestFor: "Birthdays and family events",
      mood: "Soft peach, butter and mint, with rounded shapes and a little confetti.",
      palette: [
        { name: "Peach", hex: "#F6C9B5" },
        { name: "Butter", hex: "#F6DFA8" },
        { name: "Mint", hex: "#CFE5D6" },
      ],
    },
    classes: {
      page: "bg-[#fdf4ed] text-[#3f302b]",
      heading: "font-serif font-semibold italic text-[#8f4535]",
      eyebrow: "font-sans text-sm font-bold text-[#9a4c3b]",
      muted: "text-[#6c5a52]",
      accent: "text-[#9a4c3b]",
      rule: "border-[#f0d9cb]",
      surface: "bg-white border border-[#f3dccd]",
      primaryButton: "bg-[#9a4c3b] text-white hover:bg-[#833f31] rounded-full",
      secondaryButton: "border border-[#e9b7a6] bg-[#fff8f3] text-[#833f31] hover:bg-[#fde9df] rounded-full",
      coverFade: "from-[#fdf4ed] via-[#fdf4ed]/10 to-transparent",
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
      eyebrow: "font-sans text-sm font-bold text-rosewood",
      muted: "text-muted",
      accent: "text-rosewood",
      rule: "border-[#ddd3c8]",
      surface: "bg-white border border-[#e4dbd0]",
      primaryButton: "bg-burgundy text-white hover:bg-wine rounded-md",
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

type Template = EventTheme & { template: NonNullable<EventTheme["template"]> };

/** The three ready-made templates offered on the marketing site, in order. */
export const TEMPLATES: Template[] = THEME_LIST.filter((theme): theme is Template => Boolean(theme.template));

export function themeBySlug(slug: string): EventTheme | undefined {
  return THEME_LIST.find((theme) => theme.slug === slug);
}

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  wedding: "Wedding",
  "annual-dinner": "Corporate annual dinner",
  birthday: "Birthday",
  "special-event": "Special event",
};
