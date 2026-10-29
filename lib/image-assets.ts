// Central map of every image the prototype uses.
//
// To replace a placeholder, drop a new file at the same path in public/images
// (keeping the aspect ratio listed beside it) or point `src` at a new file here.
// Width and height are used to reserve space and avoid layout shift, so update
// them if the replacement has a different ratio.

import type { ImageAsset } from "./types";

const PORTRAIT = { width: 1080, height: 1350 } as const; // 4:5
const LANDSCAPE = { width: 1500, height: 1000 } as const; // 3:2
const SQUARE = { width: 1200, height: 1200 } as const; // 1:1
const WIDE = { width: 1920, height: 1080 } as const; // 16:9

export const brandingImages = {
  heroReception: {
    src: "/images/branding/hero-reception.jpg",
    ...PORTRAIT,
    alt: "Guests raising glasses beneath warm string lights at an evening reception",
  },
  finalCtaTablescape: {
    src: "/images/branding/final-cta-tablescape.jpg",
    ...WIDE,
    alt: "A long candlelit dinner table set for celebration",
  },
  hostsOrganiser: {
    src: "/images/branding/hosts-organiser.jpg",
    ...LANDSCAPE,
    alt: "An organiser reviewing guest photos on a laptop beside fresh flowers",
  },
} satisfies Record<string, ImageAsset>;

export const occasionImages = {
  wedding: {
    src: "/images/wedding/occasion-wedding.jpg",
    ...PORTRAIT,
    alt: "Ivory florals and a bride's veil catching soft afternoon light",
  },
  annualDinner: {
    src: "/images/annual-dinner/occasion-annual-dinner.jpg",
    ...PORTRAIT,
    alt: "A ballroom set for a corporate gala, lit in deep gold",
  },
  birthday: {
    src: "/images/birthday/occasion-birthday.jpg",
    ...PORTRAIT,
    alt: "Colourful balloons and confetti over a birthday table",
  },
  specialEvents: {
    src: "/images/special-events/occasion-special-events.jpg",
    ...PORTRAIT,
    alt: "Family and friends gathered in a bright, airy hall",
  },
} satisfies Record<string, ImageAsset>;

export const coverImages = {
  wedding: {
    src: "/images/wedding/wedding-cover.jpg",
    ...WIDE,
    alt: "Aisyah and Daniel framed by a garden arch of ivory roses",
  },
  annualDinner: {
    src: "/images/annual-dinner/annual-dinner-cover.jpg",
    ...WIDE,
    alt: "A darkened ballroom with a gold-lit stage",
  },
  birthday: {
    src: "/images/birthday/birthday-cover.jpg",
    ...WIDE,
    alt: "Balloons, streamers and a party table in bright daylight",
  },
  specialEvents: {
    src: "/images/special-events/special-events-cover.jpg",
    ...WIDE,
    alt: "A long communal table in a light-filled hall",
  },
} satisfies Record<string, ImageAsset>;

export const galleryImages = {
  firstLook: { src: "/images/gallery/gallery-01-first-look.jpg", ...PORTRAIT, alt: "Daniel turning to see Aisyah for the first time" },
  ceremonyAisle: { src: "/images/gallery/gallery-02-ceremony-aisle.jpg", ...LANDSCAPE, alt: "Guests lining the garden aisle during the ceremony" },
  ringExchange: { src: "/images/gallery/gallery-03-ring-exchange.jpg", ...SQUARE, alt: "Close-up of the ring exchange" },
  familyPortrait: { src: "/images/gallery/gallery-04-family-portrait.jpg", ...LANDSCAPE, alt: "Both families together on the lawn" },
  grandparents: { src: "/images/gallery/gallery-05-grandparents.jpg", ...PORTRAIT, alt: "Aisyah's grandparents sharing a quiet moment" },
  gardenFlorals: { src: "/images/gallery/gallery-06-garden-florals.jpg", ...PORTRAIT, alt: "Garden roses and baby's breath along the pergola" },
  candlelitTable: { src: "/images/gallery/gallery-07-candlelit-table.jpg", ...LANDSCAPE, alt: "Candlelit reception tables before dinner" },
  firstDance: { src: "/images/gallery/gallery-08-first-dance.jpg", ...PORTRAIT, alt: "The couple's first dance under warm lights" },
  cakeCutting: { src: "/images/gallery/gallery-09-cake-cutting.jpg", ...SQUARE, alt: "Cutting the three-tier wedding cake" },
  friendsLaughing: { src: "/images/gallery/gallery-10-friends-laughing.jpg", ...LANDSCAPE, alt: "University friends laughing at their table" },
  sparklerExit: { src: "/images/gallery/gallery-11-sparkler-exit.jpg", ...PORTRAIT, alt: "A tunnel of sparklers for the send-off" },
  bouquetDetail: { src: "/images/gallery/gallery-12-bouquet-detail.jpg", ...SQUARE, alt: "Detail of the blush and ivory bouquet" },
  kompangArrival: { src: "/images/gallery/gallery-13-kompang-arrival.jpg", ...LANDSCAPE, alt: "The kompang troupe welcoming the couple" },
  littleGuests: { src: "/images/gallery/gallery-14-little-guests.jpg", ...PORTRAIT, alt: "Two flower girls sharing a secret" },
  goldenHour: { src: "/images/gallery/gallery-15-golden-hour.jpg", ...LANDSCAPE, alt: "The couple walking through the garden at golden hour" },
  handwrittenNote: { src: "/images/gallery/gallery-16-handwritten-note.jpg", ...PORTRAIT, alt: "A handwritten note left on the guest table" },
} satisfies Record<string, ImageAsset>;
