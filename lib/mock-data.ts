// Demo content for the prototype. Nothing here is fetched from a server.
// When a backend arrives, these become seed rows / fixtures.

import { DEFAULT_DESIGN } from "./event-design";
import { coverImages, galleryImages, occasionImages } from "./image-assets";
import type { EventDetails, GallerySettings, Memory, MemoryMoment, Occasion } from "./types";

export const DEMO_EVENT: EventDetails = {
  id: "evt_aisyah_daniel",
  slug: "demo",
  name: "Aisyah & Daniel's Wedding",
  hosts: "Aisyah & Daniel",
  category: "wedding",
  templateId: DEFAULT_DESIGN.templateId,
  paletteId: DEFAULT_DESIGN.paletteId,
  date: "2026-10-24",
  venue: "Laman Seri Garden Hall, Kuala Lumpur",
  welcomeMessage: "We're so glad you're here. Help us remember this beautiful day.",
  coverImage: coverImages.wedding,
  submissionsOpen: true,
};

export const DEMO_SETTINGS: GallerySettings = {
  visibility: "link",
  accessCode: "AISYAH24",
  requireApproval: false,
  // Off by default so the album shows only photos, captions and hearts.
  allowGuestDownloads: false,
};

/**
 * Simulated sign-in only. These are shown openly on the login screen and are
 * never written to browser storage. This is not real authentication.
 */
export const DEMO_CREDENTIALS = {
  email: "host@evermory.demo",
  password: "memories2026",
  hostName: "Aisyah",
} as const;

export const MOMENT_LABELS: Record<MemoryMoment, string> = {
  ceremony: "Ceremony",
  reception: "Reception",
  portraits: "Portraits",
  candid: "Candid",
  details: "Details",
};

const memory = (
  id: string,
  image: Memory["image"],
  moment: MemoryMoment,
  createdAt: string,
  likes: number,
  caption: string,
  guestName?: string,
): Memory => ({
  id,
  eventId: DEMO_EVENT.id,
  image,
  moment,
  createdAt,
  likes,
  caption,
  guestName,
  hidden: false,
});

export const SEED_MEMORIES: Memory[] = [
  memory("m01", galleryImages.firstLook, "portraits", "2026-10-24T15:12:00+08:00", 42,
    "The second he turned around. I've never seen Daniel go that quiet. Absolutely worth the 6am drive.", "Hafiz Rahman"),
  memory("m02", galleryImages.kompangArrival, "ceremony", "2026-10-24T15:40:00+08:00", 27,
    "The kompang started and every single phone went up. Goosebumps.", "Nurul Huda"),
  memory("m03", galleryImages.ringExchange, "ceremony", "2026-10-24T16:05:00+08:00", 35,
    "Hands shaking just a little. Congratulations, you two.", "Mei Ling Tan"),
  memory("m04", galleryImages.grandparents, "candid", "2026-10-24T16:22:00+08:00", 51,
    "Tok Wan held Nenek's hand through the whole akad. Fifty-two years married and still like this.", "Auntie Rosmah"),
  memory("m05", galleryImages.ceremonyAisle, "ceremony", "2026-10-24T16:30:00+08:00", 18,
    "Front row view from the aunties' section. We came prepared with tissues.", "Siti Aminah"),
  memory("m06", galleryImages.gardenFlorals, "details", "2026-10-24T16:48:00+08:00", 14,
    "Whoever did these flowers deserves an award. The whole garden smelled like roses.", "Priya Nair"),
  memory("m07", galleryImages.familyPortrait, "portraits", "2026-10-24T17:10:00+08:00", 23,
    "Took eleven tries to get everyone looking at the camera. This is try number twelve.", "Uncle Ramli"),
  memory("m08", galleryImages.littleGuests, "candid", "2026-10-24T17:35:00+08:00", 46,
    "Our flower girls planning their next move. Pretty sure it involved the dessert table.", "Farah Idris"),
  memory("m09", galleryImages.goldenHour, "portraits", "2026-10-24T18:52:00+08:00", 39,
    "Caught them sneaking off for golden hour photos. Didn't even have to pose them."),
  memory("m10", galleryImages.candlelitTable, "reception", "2026-10-24T19:30:00+08:00", 16,
    "Table 7 before the chaos began. Thank you for seating all the cousins together, brave decision.", "Kavin Raj"),
  memory("m11", galleryImages.friendsLaughing, "reception", "2026-10-24T20:05:00+08:00", 31,
    "UM Class of 2017 reunited. Daniel's best man speech had us crying for the wrong reasons.", "Jason Lim"),
  memory("m12", galleryImages.cakeCutting, "reception", "2026-10-24T20:40:00+08:00", 22,
    "Three tiers of pandan and gula melaka. Aisyah, I want the recipe.", "Sarah & Adam"),
  memory("m13", galleryImages.firstDance, "reception", "2026-10-24T21:02:00+08:00", 58,
    "First dance to the song from their first road trip. Not a dry eye in the hall.", "Nurul Huda"),
  memory("m14", galleryImages.bouquetDetail, "details", "2026-10-24T21:20:00+08:00", 12,
    "Snuck a close-up of the bouquet while everyone was dancing. Blush, ivory and a little eucalyptus.", "Mei Ling Tan"),
  memory("m15", galleryImages.handwrittenNote, "details", "2026-10-24T21:45:00+08:00", 29,
    "Left this at the guest table: may your home always be as full of laughter as tonight was.", "Cikgu Zainab"),
  memory("m16", galleryImages.sparklerExit, "candid", "2026-10-24T22:30:00+08:00", 64,
    "The sparkler send-off. Blurry, bright and exactly how tonight felt.", "Hafiz Rahman"),
];

export const OCCASIONS: Occasion[] = [
  {
    category: "wedding",
    title: "Weddings",
    kicker: "From akad to the last dance",
    description:
      "Your photographer captures the portraits. Your guests catch everything else: the aunties' tears, the cousins' table, the moment the music started.",
    image: occasionImages.wedding,
  },
  {
    category: "annual-dinner",
    title: "Corporate Annual Dinners",
    kicker: "Recognition worth remembering",
    description: "Award moments, team tables and stage performances, gathered for the whole company to revisit.",
    image: occasionImages.annualDinner,
  },
  {
    category: "birthday",
    title: "Birthdays",
    kicker: "Big numbers, bigger smiles",
    description: "First birthdays to eightieths, with a photo and a wish from everyone who came.",
    image: occasionImages.birthday,
  },
  {
    category: "special-event",
    title: "Special Events",
    kicker: "Engagements, anniversaries, reunions",
    description: "A flexible guestbook for engagement parties, anniversaries and family gatherings.",
    image: occasionImages.specialEvents,
  },
];
