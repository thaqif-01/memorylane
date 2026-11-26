// Evermory packages and price calculation.
//
// This is the single source of truth for package prices and features; add-on
// services live in lib/add-ons.ts. The homepage pricing cards, the /order form
// and the POST /api/orders route all read from these files, and the server
// recalculates every total from here: a price sent by the browser is never
// used. Prices are one-time, per event, in Malaysian Ringgit.
//
// Not yet built into the product (the site sells them as package inclusions,
// never as something to try in the demo): video uploads, and enforcing the
// media limits per package.

import { ADD_ONS, availabilityFor, DELIVERY_NOTE, getAddOn, type AddOnId } from "./add-ons";

export type PackageId = "essential" | "memories" | "signature";

export interface Package {
  id: PackageId;
  name: string;
  /** Whole ringgit, shown as "RM79". What the customer pays. */
  price: number;
  /**
   * The normal price, shown struck through above `price` while PROMO runs.
   * Display only: totals always use `price`.
   */
  regularPrice?: number;
  /** One line under the price. */
  summary: string;
  /** Memories is the recommended package, set in burgundy. */
  recommended?: boolean;
  /** Signature: the premium card with free Custom Design and Digital Invitation. */
  premium?: boolean;
  media: {
    /** "Up to 500 photos" */
    allowance: string;
    /** "Suggested allocation: 400 photos and 100 videos" */
    suggested?: string;
    /** "Photo-only uploads" or "Videos up to 15 seconds" */
    video: string;
  };
  /** Days the gallery and dashboard stay open after the event. */
  accessDays: number;
  /** Every feature, in the order shown on the pricing card. */
  features: string[];
  /** Features drawn as highlighted rows on the pricing card. */
  highlights: string[];
}

/** The launch offer. Set `active` to false to hide every struck-through price. */
export const PROMO = { active: true, label: "Launch promo" };

const TEMPLATE_FEATURES = ["Three ready-made templates", "Five color palettes per template", "Choose one template and color palette"];
const QR_INCLUDED = "100 physical A7 QR cards included";

export const PACKAGES: Package[] = [
  {
    id: "essential",
    name: "Essential",
    price: 69,
    regularPrice: 129,
    summary: "A photo guestbook for intimate events.",
    media: { allowance: "Up to 500 photos", video: "Photo-only uploads" },
    accessDays: 7,
    features: [
      "Up to 500 photos",
      "Photo-only uploads",
      ...TEMPLATE_FEATURES,
      "Digital event QR code",
      "Guest names and captions",
      "Shared gallery",
      "Organiser dashboard",
      "Individual photo downloads",
      "ZIP download",
      "7-day post-event access",
    ],
    highlights: [],
  },
  {
    id: "memories",
    name: "Memories",
    price: 139,
    regularPrice: 199,
    summary: "Photos and short videos, with printed QR cards.",
    recommended: true,
    media: {
      allowance: "Up to 500 combined media",
      suggested: "Suggested allocation: 400 photos and 100 videos",
      video: "Videos up to 15 seconds",
    },
    accessDays: 14,
    features: [
      "Up to 500 combined media",
      "Suggested allocation: 400 photos and 100 videos",
      "Videos up to 15 seconds",
      ...TEMPLATE_FEATURES,
      "Digital event QR code",
      QR_INCLUDED,
      "Guest names and messages",
      "Photo and video gallery",
      "Organiser dashboard",
      "Individual photo downloads",
      "ZIP download",
      "14-day post-event access",
    ],
    highlights: [QR_INCLUDED],
  },
  {
    id: "signature",
    name: "Signature",
    price: 219,
    regularPrice: 299,
    summary: "Your event. Your vision. Your own custom-designed guestbook.",
    premium: true,
    media: {
      allowance: "Up to 1,000 combined media",
      suggested: "Suggested allocation: 800 photos and 200 videos",
      video: "Videos up to 30 seconds",
    },
    accessDays: 21,
    features: [
      "Up to 1,000 combined media",
      "Suggested allocation: 800 photos and 200 videos",
      "Videos up to 30 seconds",
      "All three ready-made templates",
      "Five color palettes per template",
      "Choose one template and color palette",
      "Digital event QR code",
      QR_INCLUDED,
      "FREE Custom Design",
      "FREE Digital Invitation",
      "Priority support",
      "Guest names and messages",
      "Shared gallery",
      "Organiser dashboard",
      "Individual photo downloads",
      "ZIP download",
      "21-day post-event access",
    ],
    highlights: [QR_INCLUDED, "FREE Custom Design", "FREE Digital Invitation"],
  },
];

export const PACKAGE_IDS = PACKAGES.map((p) => p.id);

export function getPackage(id: unknown): Package | null {
  return PACKAGES.find((p) => p.id === id) ?? null;
}

export const SIGNATURE = getPackage("signature")!;

/** "7 days after the event" */
export const accessLabel = (pkg: Package) => `${pkg.accessDays} days after the event`;

/** "RM79" */
export const rm = (amount: number) => `RM${amount.toLocaleString("en-MY")}`;

/** The struck-through regular price and the saving, while the promo runs. */
export function promoFor(pkg: Package): { regular: number; saving: number } | null {
  if (!PROMO.active || !pkg.regularPrice || pkg.regularPrice <= pkg.price) return null;
  return { regular: pkg.regularPrice, saving: pkg.regularPrice - pkg.price };
}

// ---------------------------------------------------------------------------
// Price calculation

/** Which add-on services the customer wants. */
export interface AddOnChoices {
  /** Essential only: Memories and Signature include 100 cards. */
  qrCards: boolean;
  customDesign: boolean;
  invitationRsvp: boolean;
}

const CHOICE_KEYS: Record<AddOnId, keyof AddOnChoices> = {
  "qr-cards": "qrCards",
  "custom-design": "customDesign",
  "invitation-rsvp": "invitationRsvp",
};

export interface PriceLine {
  id: AddOnId;
  name: string;
}

export interface PriceBreakdown {
  packagePrice: number;
  /** Paid add-ons with a fixed price (QR cards, Custom Design, Digital Invitation; prices in lib/add-ons.ts). */
  fixed: (PriceLine & { price: number })[];
  /** Benefits the package includes at no charge (QR cards, free Custom Design, free Digital Invitation). */
  included: PriceLine[];
  /** Selected services whose price is confirmed by the team. Never added to the total. */
  enquiry: PriceLine[];
  /** Charges confirmed separately (delivery of physical cards). Never added to the total. */
  separate: { id: "delivery"; name: string; note: string }[];
  /** Package price plus fixed add-ons only. */
  total: number;
}

/** True when the order involves printed cards, included or added. */
export function hasPhysicalCards(pkg: Package, choices: Pick<AddOnChoices, "qrCards">): boolean {
  return availabilityFor("qr-cards", pkg.id) === "included" || choices.qrCards;
}

/**
 * Package price plus the fixed-price add-ons the customer selected. Included
 * benefits cost nothing; enquiry-based services and delivery are listed but
 * never added. A QR card choice is ignored for packages that include cards.
 */
export function calculateTotal(pkg: Package, choices: AddOnChoices): PriceBreakdown {
  const fixed: PriceBreakdown["fixed"] = [];
  const included: PriceLine[] = [];
  const enquiry: PriceLine[] = [];

  for (const addOn of ADD_ONS) {
    const availability = availabilityFor(addOn.id, pkg.id);
    const line = { id: addOn.id, name: addOn.id === "qr-cards" ? "100 physical A7 QR cards" : addOn.name };
    if (availability === "included") {
      // QR cards are always part of Memories and Signature; free Custom Design
      // and RSVP count once the customer chooses to use them.
      if (addOn.id === "qr-cards" || choices[CHOICE_KEYS[addOn.id]]) included.push(line);
      continue;
    }
    if (!choices[CHOICE_KEYS[addOn.id]]) continue;
    if (addOn.price === null) enquiry.push(line);
    else fixed.push({ ...line, price: addOn.price });
  }

  const separate: PriceBreakdown["separate"] = hasPhysicalCards(pkg, choices) ? [{ id: "delivery", name: "Delivery of QR cards", note: DELIVERY_NOTE }] : [];
  const total = pkg.price + fixed.reduce((sum, f) => sum + f.price, 0);
  return { packagePrice: pkg.price, fixed, included, enquiry, separate, total };
}

export const ENQUIRY_TOTAL_NOTE = "Your final total may be confirmed by our team depending on selected enquiry-based add-ons.";

/** Custom Design price for this package: the add-on price for Essential and Memories, 0 (included) for Signature. */
export function customDesignPrice(pkg: Package): number {
  return availabilityFor("custom-design", pkg.id) === "included" ? 0 : (getAddOn("custom-design").price ?? 0);
}
