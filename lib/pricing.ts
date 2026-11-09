// Evermory event packages. Edit prices and features here; the homepage
// pricing section, FAQ and Custom Creation card read from this file. Prices
// are one-time, per event, in Malaysian Ringgit. There is no checkout:
// packages are enquiries only.
//
// These are the proposed package limits. Video uploads and the media limits
// are not built into the demo yet, so the site describes them as package
// inclusions, never as something to try in the demo.

export type PackageId = "essential" | "memories" | "signature";

export interface Package {
  id: PackageId;
  name: string;
  /** Whole ringgit, shown as "RM79". */
  price: number;
  /** One line under the price. */
  summary: string;
  /** The recommended package is set in burgundy. */
  recommended?: boolean;
  /** Includes one free custom template (Signature only). */
  customDesign?: boolean;
  /** Days the gallery and dashboard stay open after the event. */
  accessDays: number;
  /** Quick comparison lines shown above the full feature list. */
  glance: { media: string; video: string };
  /** Full feature list. The custom template line is rendered separately, highlighted. */
  features: string[];
}

export const PACKAGES: Package[] = [
  {
    id: "essential",
    name: "Essential",
    price: 79,
    summary: "A photo guestbook for intimate events.",
    accessDays: 7,
    glance: { media: "Up to 500 photos", video: "Photo only" },
    features: [
      "Up to 500 photos",
      "Photo only",
      "Three ready-made templates",
      "Event QR code",
      "Guest names and captions",
      "Shared gallery",
      "Organiser dashboard",
      "ZIP download",
      "7-day post-event access",
    ],
  },
  {
    id: "memories",
    name: "Memories",
    price: 149,
    summary: "Photos and short videos from every guest.",
    recommended: true,
    accessDays: 14,
    glance: { media: "Up to 500 photos and videos", video: "Videos up to 15 seconds" },
    features: [
      "Up to 500 combined media",
      "Suggested 400 photos and 100 videos",
      "Videos up to 15 seconds",
      "Three ready-made templates",
      "Event QR code",
      "Guest names and messages",
      "Photo and video gallery",
      "Organiser dashboard",
      "ZIP download",
      "14-day post-event access",
    ],
  },
  {
    id: "signature",
    name: "Signature",
    price: 229,
    summary: "Your event. Your vision. Your own custom-designed guestbook.",
    customDesign: true,
    accessDays: 21,
    glance: { media: "Up to 1,000 photos and videos", video: "Videos up to 30 seconds" },
    features: [
      "Up to 1,000 combined media",
      "Suggested 800 photos and 200 videos",
      "Videos up to 30 seconds",
      "All three ready-made templates",
      "Free custom template",
      "Event QR code",
      "Priority support",
      "Organiser dashboard",
      "ZIP download",
      "21-day post-event access",
    ],
  },
];

export const CUSTOM_TEMPLATE_FEATURE = "Free custom template";

export const SIGNATURE = PACKAGES.find((p) => p.id === "signature")!;

/** "Essential: 7 days, Memories: 14 days, Signature: 21 days" style list. */
export const ACCESS_BY_PACKAGE = PACKAGES.map((p) => ({ name: p.name, days: p.accessDays }));
