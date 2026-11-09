// Evermory event packages. Edit prices and features here; the homepage
// pricing section and FAQ read from this file. Prices are one-time, per event,
// in Malaysian Ringgit. There is no checkout: packages are enquiries only.
//
// These are the proposed package limits. Video uploads and the media limits
// are not built into the demo yet, so the site describes them as package
// inclusions, never as something to try in the demo.

export interface Package {
  id: "essential" | "memories" | "signature";
  name: string;
  /** Whole ringgit, shown as "RM79". */
  price: number;
  /** One line under the price. */
  summary: string;
  /** The recommended package is highlighted in burgundy. */
  recommended?: boolean;
  /** Quick comparison lines shown above the full feature list. */
  glance: { media: string; video: string };
  features: string[];
}

export const PACKAGES: Package[] = [
  {
    id: "essential",
    name: "Essential",
    price: 79,
    summary: "A photo guestbook for intimate events.",
    glance: { media: "Up to 500 photos", video: "Photo only" },
    features: [
      "Three ready-made templates",
      "Event QR code",
      "Guest names and captions",
      "Shared gallery",
      "Organiser dashboard",
      "ZIP download",
      "14-day post-event access",
    ],
  },
  {
    id: "memories",
    name: "Memories",
    price: 149,
    summary: "Photos and short videos from every guest.",
    recommended: true,
    glance: { media: "Up to 500 photos and videos", video: "Videos up to 15 seconds" },
    features: [
      "Suggested: 400 photos and 100 videos",
      "Photo and video gallery",
      "Three ready-made templates",
      "Event QR code",
      "Guest names and messages",
      "Organiser dashboard",
      "ZIP download",
      "14-day post-event access",
    ],
  },
  {
    id: "signature",
    name: "Signature",
    price: 229,
    summary: "For large celebrations and corporate events.",
    glance: { media: "Up to 1,000 photos and videos", video: "Videos up to 30 seconds" },
    features: [
      "Suggested: 800 photos and 200 videos",
      "All three ready-made templates",
      "Premium cover design",
      "Print-ready QR",
      "Moderation features",
      "Priority support",
      "Organiser dashboard",
      "ZIP download",
      "14-day post-event access",
    ],
  },
];

export const POST_EVENT_DAYS = 14;
