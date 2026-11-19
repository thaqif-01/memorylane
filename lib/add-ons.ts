// Evermory add-on services: what each one is, what it costs (or that the price
// is on enquiry), and whether each package includes it or offers it as an
// option. The pricing cards, homepage, /add-ons, /order, POST /api/orders and
// the order emails all read from here.
//
// price: a whole-ringgit amount, or null when the price is set per enquiry. A
// null price is always shown as "Price available upon enquiry", never as RM0,
// and is never added to a total. Delivery is never part of any price.

import type { PackageId } from "./pricing";

export type AddOnId = "qr-cards" | "custom-design" | "invitation-rsvp";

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
  /** A design-on-request option, with a sentence explaining it. */
  ownDesign?: { title: string; text: string };
}

export const ENQUIRY_LABEL = "Price available upon enquiry";

export const DELIVERY_NOTE = "Delivery charges may apply depending on your event location. Our team will confirm the delivery fee separately.";

/** Physical QR cards: one fixed format. */
export const QR_CARDS = {
  quantity: 100,
  size: "A7",
  dimensions: "74 × 105 mm",
} as const;

/** What a Digital Invitation can include. Short labels plus one line each. */
export const INVITATION_FEATURES = [
  { id: "calendar", label: "Calendar", text: "Guests save the date to their phone calendar." },
  { id: "contacts", label: "Contacts", text: "Call or message the hosts in one tap." },
  { id: "countdown", label: "Countdown", text: "A live countdown to the big day." },
  { id: "navigation", label: "Navigation", text: "Directions to the venue in Google Maps or Waze." },
  { id: "song", label: "Song", text: "Your chosen song plays as guests open the card." },
  { id: "effects", label: "Effects", text: "Gentle falling petals and animated details." },
  { id: "attendance", label: "Attendance", text: "Guests confirm whether they can come, and how many." },
  { id: "rsvp-wish", label: "RSVP / Wish", text: "Guests reply and leave you a wish." },
  { id: "guest-list", label: "Guest List", text: "See every reply and wish in one list." },
] as const;

export type InvitationFeatureId = (typeof INVITATION_FEATURES)[number]["id"];

export const CUSTOM_DESIGN = {
  revisions: 2,
  scopeNote:
    "Includes up to two reasonable revision rounds. Unlimited revisions and new design concepts are not included, and major changes after the agreed concept are quoted separately.",
} as const;

export const ADD_ONS: AddOn[] = [
  {
    id: "qr-cards",
    name: "Physical QR Cards",
    description: "Make sharing memories effortless. Provide your guests with beautifully printed QR cards for easy access to your event guestbook.",
    price: 30,
    availability: { essential: "optional", memories: "included", signature: "included" },
    details: [
      `${QR_CARDS.quantity} physical QR cards`,
      `${QR_CARDS.size} size (${QR_CARDS.dimensions})`,
      "Suitable for event tables",
      "Guests scan the QR code to access their event guestbook",
      "Can request your own card design",
    ],
    selectedNote: DELIVERY_NOTE,
    ownDesign: {
      title: "Can request your own card design",
      text: "Ask for a personalised card design to match your event theme: your colors, flowers, names and wording.",
    },
  },
  {
    id: "custom-design",
    name: "Custom Design",
    description: "Give your event a more personal touch with a design inspired by your ideas, colors and story.",
    price: 49,
    availability: { essential: "optional", memories: "optional", signature: "included" },
    details: [
      "Personalised visual direction",
      "Share your inspiration and preferred colors",
      "Personalised event cover",
      "Matching invitation page",
      "Matching upload page",
      "Matching shared gallery",
      "Up to two reasonable revision rounds",
    ],
  },
  {
    id: "invitation-rsvp",
    name: "Digital Invitation",
    description: "Share a beautifully designed digital invitation with interactive features that make it easy for guests to explore your event and respond.",
    price: null,
    availability: { essential: "optional", memories: "optional", signature: "included" },
    details: [...INVITATION_FEATURES.map((f) => f.label), "Can request your own design"],
    selectedNote: "Our team will contact you to discuss your invitation design, features and RSVP / Wish questions.",
    ownDesign: {
      title: "Can request your own design",
      text: "Ask for a personalised invitation style based on your preferred colors, flowers, layout and visual inspiration.",
    },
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
