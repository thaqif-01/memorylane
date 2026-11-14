// Evermory add-on services: what each one is, what it costs (or that the price
// is on enquiry), and whether each package includes it or offers it as an
// option. The pricing cards, homepage, /add-ons, /order, POST /api/orders and
// the order emails all read from here.
//
// price: a whole-ringgit amount, or null when the price is set per enquiry. A
// null price is always shown as "Price available upon enquiry", never as RM0,
// and is never added to a total. Delivery is never part of any price.

import type { PackageId } from "./pricing";

export type AddOnId = "qr-cards" | "custom-design" | "audio-guestbook" | "invitation-rsvp";

/** included: part of the package at no charge. optional: can be added. */
export type Availability = "included" | "optional";

export interface AddOn {
  id: AddOnId;
  name: string;
  /** One or two sentences. */
  description: string;
  price: number | null;
  availability: Record<PackageId, Availability>;
  /** What the service includes. */
  details: string[];
  /** Shown in the order form when the customer selects it. */
  selectedNote?: string;
}

export const ENQUIRY_LABEL = "Price available upon enquiry";

export const DELIVERY_NOTE = "Delivery charges may apply. Our team will confirm the delivery fee separately.";

/** Physical QR cards: one fixed format. */
export const QR_CARDS = {
  quantity: 100,
  size: "A7",
  dimensions: "74 × 105 mm",
  stock: "300–350 GSM matte cardstock recommended",
} as const;

export const CUSTOM_DESIGN = {
  revisions: 2,
  scopeNote:
    "Includes up to two reasonable revision rounds. Unlimited revisions and new design concepts are not included, and major changes after the agreed concept are quoted separately.",
} as const;

export const ADD_ONS: AddOn[] = [
  {
    id: "qr-cards",
    name: "Physical QR Cards",
    description: "Printed cards for your event tables. Guests scan the code to open your guestbook.",
    price: 30,
    availability: { essential: "optional", memories: "included", signature: "included" },
    details: [
      `${QR_CARDS.quantity} physical QR cards`,
      `${QR_CARDS.size} size (${QR_CARDS.dimensions})`,
      QR_CARDS.stock,
      "Designed for event tables",
      "Guests scan the QR code to open the event guestbook",
    ],
    selectedNote: DELIVERY_NOTE,
  },
  {
    id: "custom-design",
    name: "Custom Design",
    description: "A look made for your event, built around the colors and inspiration you share with us.",
    price: 49,
    availability: { essential: "optional", memories: "optional", signature: "included" },
    details: [
      "Personalised visual direction",
      "Share your inspiration and preferred colors",
      "Personalised event cover",
      "Matching invitation, upload page and gallery",
      "Up to two reasonable revision rounds",
    ],
  },
  {
    id: "audio-guestbook",
    name: "Audio Guestbook",
    description:
      "Let your guests leave something more personal than a photograph. Guests pick up a telephone and record heartfelt voice messages for you to keep.",
    price: null,
    availability: { essential: "optional", memories: "optional", signature: "optional" },
    details: ["Physical wedding phone guestbook", "Guests record voice messages", "Digital audio recordings provided to you"],
    selectedNote: "Our team will contact you to discuss availability, event location and pricing.",
  },
  {
    id: "invitation-rsvp",
    name: "Digital Invitation & RSVP",
    description: "Share a beautifully designed digital invitation and let your guests confirm their attendance online.",
    price: null,
    availability: { essential: "optional", memories: "optional", signature: "included" },
    details: ["Personalised digital invitation", "Event date, time and venue", "Shareable invitation link", "RSVP form", "Attendance summary for the organiser"],
    selectedNote: "Our team will contact you to discuss the invitation design and RSVP requirements.",
  },
];

export function getAddOn(id: AddOnId): AddOn {
  return ADD_ONS.find((a) => a.id === id)!;
}

export function availabilityFor(id: AddOnId, packageId: PackageId): Availability {
  return getAddOn(id).availability[packageId];
}

/** "RM49", "Included" or "Price available upon enquiry" for this package. */
export function addOnPriceLabel(id: AddOnId, packageId: PackageId): string {
  const addOn = getAddOn(id);
  if (addOn.availability[packageId] === "included") return "Included";
  return addOn.price === null ? ENQUIRY_LABEL : `RM${addOn.price}`;
}

/** Add-ons a package can add (not already included), in display order. */
export function optionalAddOns(packageId: PackageId): AddOn[] {
  return ADD_ONS.filter((a) => a.availability[packageId] === "optional");
}

/** Add-on ids accepted in /order?addon= links. */
export const ADD_ON_IDS = ADD_ONS.map((a) => a.id);
