// Central map of every image Evermory uses.
//
// To replace a placeholder, save the real photo at the same path in
// public/images with the same aspect ratio (noted beside each group), or point
// `src` at a new file here. Width and height reserve space before the image
// loads, so update them if a replacement uses a different ratio.
//
//   1. Homepage wedding hero ......... wedding/home-hero-wedding.jpg   (4:5)
//      and its overlapping detail .... wedding/home-hero-detail.jpg    (4:5)
//   2. Wedding event cover ........... wedding/wedding-cover.jpg       (16:9)
//   3. Wedding gallery samples ....... wedding/gallery/*.jpg           (4:5, 3:2, 1:1)
//   4. Corporate annual dinner ....... annual-dinner/*.jpg             (16:9 cover, 4:5 card)
//   5. Birthday celebration .......... birthday/*.jpg                  (16:9 cover, 4:5 card)
//   6. Special event ................. special-events/*.jpg            (16:9 cover, 4:5 card)

import type { ImageAsset } from "./types";

const PORTRAIT = { width: 1080, height: 1350 } as const; // 4:5
const LANDSCAPE = { width: 1500, height: 1000 } as const; // 3:2
const SQUARE = { width: 1200, height: 1200 } as const; // 1:1
const WIDE = { width: 1920, height: 1080 } as const; // 16:9

/** 1. Homepage hero: the main photograph and a smaller overlapping detail shot. */
export const homeHero: ImageAsset = {
  src: "/images/wedding/home-hero-wedding.jpg",
  ...PORTRAIT,
  alt: "A bride and groom laughing with their guests under warm evening lights",
};

export const homeHeroDetail: ImageAsset = {
  src: "/images/wedding/home-hero-detail.jpg",
  ...PORTRAIT,
  alt: "A guest's photo of the bride's bouquet resting on a table",
};

/**
 * 0. Marketing homepage.
 *    Replace each file in public/images/marketing with a real event photo,
 *    same 4:5 portrait ratio:
 *      hero-celebration.jpg ... guests celebrating, phones out, warm light
 *      hero-guest-phone.jpg ... spare, a guest scanning the QR card
 *      events-wedding.jpg ..... a wedding or engagement moment
 *      events-corporate.jpg ... a corporate event or annual dinner
 *      events-birthday.jpg .... a birthday celebration
 *      events-family.jpg ...... a family gathering or reunion
 */
const marketing = (file: string, alt: string): ImageAsset => ({ src: `/images/marketing/${file}`, ...PORTRAIT, alt });

export const marketingImages = {
  hero: marketing("hero-celebration.jpg", "Guests at a celebration sharing photos from their phones"),
  guestPhone: marketing("hero-guest-phone.jpg", "A guest scanning the event QR code on a table card"),
  wedding: marketing("events-wedding.jpg", "A couple and their guests at a wedding reception"),
  corporate: marketing("events-corporate.jpg", "Colleagues at a company annual dinner"),
  birthday: marketing("events-birthday.jpg", "Friends gathered around a birthday cake"),
  family: marketing("events-family.jpg", "Three generations of a family at a reunion"),
} satisfies Record<string, ImageAsset>;

/**
 * Real screenshots of the working demo, shown in device frames on the
 * homepage and template gallery. Never edit these by hand: after changing the
 * demo or its photos, run the dev server and `npm run capture:previews`
 * (scripts/capture-previews.mjs) to retake them all.
 */
const PHONE_SHOT = { width: 780, height: 1560 } as const; // 390 x 780 screen at 2x
const DESKTOP_SHOT = { width: 1920, height: 1200 } as const; // 1280 x 800 screen at 1.5x
const preview = (file: string, size: { width: number; height: number }, alt: string): ImageAsset => ({
  src: `/images/previews/${file}`,
  ...size,
  alt,
});

export const previewImages = {
  invitation: preview("guest-invitation.webp", PHONE_SHOT, "The guest invitation page for Aisyah and Daniel's wedding, with Upload and View buttons"),
  upload: preview("guest-upload.webp", PHONE_SHOT, "The upload page where a guest picks photos and adds their name and a message"),
  gallery: preview("guest-gallery.webp", PHONE_SHOT, "The shared gallery of guests' photos and captions"),
  dashboard: preview("organiser-dashboard.webp", DESKTOP_SHOT, "The organiser dashboard with upload totals, recent memories and the Download all button"),
  templateWedding: preview("template-wedding.webp", PHONE_SHOT, "The Botanical Elegance template on a phone"),
  templateCorporate: preview("template-annual-dinner.webp", PHONE_SHOT, "The Modern Signature template on a phone"),
  templateBirthday: preview("template-birthday.webp", PHONE_SHOT, "The Joyful Moments template on a phone"),
} satisfies Record<string, ImageAsset>;

/** 2 and 4 to 6. Event covers, used on the guest invitation page. */
export const coverImages = {
  wedding: {
    src: "/images/wedding/wedding-cover.jpg",
    ...WIDE,
    alt: "Aisyah and Daniel beneath a garden arch of blush and ivory roses",
  },
  annualDinner: {
    src: "/images/annual-dinner/annual-dinner-cover.jpg",
    ...WIDE,
    alt: "A ballroom set for a formal company dinner, lit in deep red",
  },
  birthday: {
    src: "/images/birthday/birthday-cover.jpg",
    ...WIDE,
    alt: "Soft balloons and a celebration table in warm afternoon light",
  },
  specialEvents: {
    src: "/images/special-events/special-events-cover.jpg",
    ...WIDE,
    alt: "Family and friends gathered around a long table in a bright hall",
  },
} satisfies Record<string, ImageAsset>;

/** Covers the organiser can choose from in Event Details. */
export const COVER_OPTIONS: { key: keyof typeof coverImages; label: string }[] = [
  { key: "wedding", label: "Garden wedding" },
  { key: "annualDinner", label: "Ballroom dinner" },
  { key: "birthday", label: "Birthday table" },
  { key: "specialEvents", label: "Family gathering" },
];

/** Occasion cards on the homepage. */
export const occasionImages = {
  wedding: {
    src: "/images/wedding/occasion-wedding.jpg",
    ...PORTRAIT,
    alt: "A bride's veil and bouquet in soft afternoon light",
  },
  annualDinner: {
    src: "/images/annual-dinner/occasion-annual-dinner.jpg",
    ...PORTRAIT,
    alt: "Guests in evening wear at a company gala",
  },
  birthday: {
    src: "/images/birthday/occasion-birthday.jpg",
    ...PORTRAIT,
    alt: "A birthday cake with candles surrounded by friends",
  },
  specialEvents: {
    src: "/images/special-events/occasion-special-events.jpg",
    ...PORTRAIT,
    alt: "Three generations of a family sharing a meal",
  },
} satisfies Record<string, ImageAsset>;

/** 3. Aisyah & Daniel's sample wedding album. */
const gallery = (file: string, size: { width: number; height: number }, alt: string): ImageAsset => ({
  src: `/images/wedding/gallery/${file}`,
  ...size,
  alt,
});

export const galleryImages = {
  firstLook: gallery("gallery-01-first-look.jpg", PORTRAIT, "Daniel turning to see Aisyah for the first time"),
  ceremonyAisle: gallery("gallery-02-ceremony-aisle.jpg", LANDSCAPE, "Guests lining the garden aisle during the ceremony"),
  ringExchange: gallery("gallery-03-ring-exchange.jpg", SQUARE, "Close-up of the ring exchange"),
  familyPortrait: gallery("gallery-04-family-portrait.jpg", LANDSCAPE, "Both families together on the lawn"),
  grandparents: gallery("gallery-05-grandparents.jpg", PORTRAIT, "Aisyah's grandparents sharing a quiet moment"),
  gardenFlorals: gallery("gallery-06-garden-florals.jpg", PORTRAIT, "Garden roses along the pergola"),
  candlelitTable: gallery("gallery-07-candlelit-table.jpg", LANDSCAPE, "Candlelit reception tables before dinner"),
  firstDance: gallery("gallery-08-first-dance.jpg", PORTRAIT, "The couple's first dance under warm lights"),
  cakeCutting: gallery("gallery-09-cake-cutting.jpg", SQUARE, "Cutting the three-tier wedding cake"),
  friendsLaughing: gallery("gallery-10-friends-laughing.jpg", LANDSCAPE, "University friends laughing at their table"),
  sparklerExit: gallery("gallery-11-sparkler-exit.jpg", PORTRAIT, "A tunnel of sparklers for the send-off"),
  bouquetDetail: gallery("gallery-12-bouquet-detail.jpg", SQUARE, "Detail of the blush and ivory bouquet"),
  kompangArrival: gallery("gallery-13-kompang-arrival.jpg", LANDSCAPE, "The kompang troupe welcoming the couple"),
  littleGuests: gallery("gallery-14-little-guests.jpg", PORTRAIT, "Two flower girls sharing a secret"),
  goldenHour: gallery("gallery-15-golden-hour.jpg", LANDSCAPE, "The couple walking through the garden at golden hour"),
  handwrittenNote: gallery("gallery-16-handwritten-note.jpg", PORTRAIT, "A handwritten note left on the guest table"),
} satisfies Record<string, ImageAsset>;
