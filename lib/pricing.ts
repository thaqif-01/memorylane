// Evermory event packages. Edit prices and features here; the homepage
// pricing section and FAQ read from this file. Prices are one-time, per event,
// in Malaysian Ringgit. There is no checkout: packages are enquiries only.

export interface Package {
  id: "essential" | "memories" | "signature";
  name: string;
  /** Whole ringgit, shown as "RM79". */
  price: number;
  /** One line under the price. */
  summary: string;
  /** Short label shown above the name, e.g. "Photos and videos". Optional. */
  highlight?: string;
  features: string[];
  /** Guidance only, shown in small print. */
  storage: string;
}

export const PACKAGES: Package[] = [
  {
    id: "essential",
    name: "Essential",
    price: 79,
    summary: "A photo guestbook for intimate events.",
    features: [
      "Up to 500 photos",
      "Photo-only uploads",
      "Event QR code",
      "Captions and guest names",
      "Shared gallery",
      "Organiser dashboard",
      "ZIP downloads",
      "14-day post-event access",
    ],
    storage: "3 GB",
  },
  {
    id: "memories",
    name: "Memories",
    price: 149,
    summary: "Photos and short videos from every guest.",
    highlight: "Photos and videos",
    features: [
      "Up to 500 media items",
      "Up to 400 photos and 100 videos",
      "Videos up to 15 seconds",
      "Photo and video gallery",
      "Event QR code",
      "Captions and wishes",
      "Organiser dashboard",
      "ZIP downloads",
      "14-day post-event access",
    ],
    storage: "6 GB",
  },
  {
    id: "signature",
    name: "Signature",
    price: 229,
    summary: "For large celebrations and corporate events.",
    features: [
      "Up to 1,000 media items",
      "Up to 800 photos and 200 videos",
      "Videos up to 30 seconds",
      "All three templates",
      "Premium cover design",
      "Print-ready QR design",
      "Moderation controls",
      "Priority support",
      "ZIP downloads",
      "14-day post-event access",
    ],
    storage: "12 GB",
  },
];

export const POST_EVENT_DAYS = 14;
