// Booking request fields and validation, shared by the /order form (for
// inline messages) and POST /api/orders (the check that counts). Prices are
// never part of this: the server works them out from lib/pricing.ts and
// lib/add-ons.ts.

import { availabilityFor } from "@/lib/add-ons";
import { getEventTemplate, getPalette, type TemplateId } from "@/lib/event-design";
import { getPackage, type PackageId } from "@/lib/pricing";

export const EVENT_TYPES = [
  "Wedding",
  "Engagement",
  "Birthday",
  "Corporate event",
  "Annual dinner",
  "Anniversary",
  "Family gathering",
  "Other",
] as const;

export type ContactMethod = "whatsapp" | "email";

export interface OrderDetails {
  // Step 1: your details
  fullName: string;
  email: string;
  phoneCountry: string;
  phoneNumber: string;
  contactMethod: ContactMethod | "";
  // Step 2: event details
  eventType: string;
  eventName: string;
  eventDate: string; // YYYY-MM-DD
  venue: string;
  guestCount: string;
  notes: string;
  // Step 3: package & style
  packageId: PackageId;
  templateId: TemplateId | "";
  paletteId: string;
  // Step 4: add-ons
  /** Paid (RM49) with Essential and Memories, free with Signature. */
  customDesign: boolean;
  designDescription: string;
  designColors: string;
  designDecor: string;
  designNotes: string;
  /** Essential only: add 100 physical A7 QR cards (RM30). Memories and Signature include them. */
  qrCards: boolean;
  /** On enquiry with every package. */
  audioGuestbook: boolean;
  /** On enquiry with Essential and Memories, free with Signature. */
  invitationRsvp: boolean;
  rsvpNotes: string;
  // Step 5: review
  agreed: boolean;
}

export type OrderField = keyof OrderDetails | "references";
export type OrderErrors = Partial<Record<OrderField, string>>;

export const MAX_LENGTH = {
  fullName: 100,
  email: 254,
  eventName: 120,
  venue: 200,
  notes: 1500,
  designDescription: 2000,
  designColors: 200,
  designDecor: 300,
  designNotes: 1500,
  rsvpNotes: 1000,
} as const;

/** Reference images: up to three JPG, PNG or WebP files of 5 MB each. */
export const REFERENCE_IMAGES = {
  maxFiles: 3,
  maxBytes: 5 * 1024 * 1024,
  types: ["image/jpeg", "image/png", "image/webp"],
  accept: ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp",
  /**
   * Vercel rejects request bodies over 4.5 MB, so the browser shrinks large
   * images before sending, and the server refuses anything bigger than this.
   */
  maxRequestBytes: 4.4 * 1024 * 1024,
} as const;

export const STEP_FIELDS: OrderField[][] = [
  ["fullName", "email", "phoneCountry", "phoneNumber", "contactMethod"],
  ["eventType", "eventName", "eventDate", "venue", "guestCount", "notes"],
  ["packageId", "templateId", "paletteId"],
  [
    "qrCards",
    "customDesign",
    "designDescription",
    "designColors",
    "designDecor",
    "references",
    "designNotes",
    "invitationRsvp",
    "rsvpNotes",
    "audioGuestbook",
  ],
  ["agreed"],
];

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

/** Today's date in Malaysia as YYYY-MM-DD. */
export function todayInMalaysia(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** "Saturday, 24 October 2026" */
export function formatEventDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

/**
 * Builds +60123456789 from the country code and number, or returns null when
 * the number doesn't look valid. Malaysian numbers may be typed with their
 * leading 0 (012-345 6789).
 */
export function normalizePhone(country: string, number: string): string | null {
  const code = country.trim().replace(/^00/, "+");
  if (!/^\+?[1-9]\d{0,2}$/.test(code)) return null;
  if (!/^[\d\s().-]+$/.test(number.trim())) return null;
  let digits = number.replace(/\D/g, "");
  const cc = code.replace("+", "");
  if (cc === "60") {
    digits = digits.replace(/^0/, "");
    // Mobile: 1x + 7 or 8 digits. Landline: area code 3 to 9 + 7 or 8 digits.
    if (!/^[1-9]\d{7,9}$/.test(digits)) return null;
  } else if (digits.length < 6 || digits.length > 14) {
    return null;
  }
  if (cc.length + digits.length > 15) return null;
  return `+${cc}${digits}`;
}

/** "+60 12-345 6789" style display, falling back to the compact form. */
export function displayPhone(e164: string): string {
  const my = /^\+60(1\d)(\d{3,4})(\d{4})$/.exec(e164);
  return my ? `+60 ${my[1]}-${my[2]} ${my[3]}` : e164;
}

function tooLong(value: string, field: keyof typeof MAX_LENGTH) {
  return value.trim().length > MAX_LENGTH[field];
}

/** Physical QR cards: included with this package, or added as an add-on. */
export function qrCardsWanted(d: Pick<OrderDetails, "packageId" | "qrCards">): boolean {
  const pkg = getPackage(d.packageId);
  if (!pkg) return false;
  return availabilityFor("qr-cards", pkg.id) === "included" || d.qrCards;
}

/**
 * Clears answers that don't apply to the chosen package and options, so
 * hidden fields can never change the order or its price. The server applies
 * this before validating.
 */
export function normalizeOrder(d: OrderDetails): OrderDetails {
  const pkg = getPackage(d.packageId);
  const out = { ...d };
  // Cards a package already includes can't be bought again.
  if (pkg && availabilityFor("qr-cards", pkg.id) === "included") out.qrCards = false;
  if (!out.customDesign) {
    out.designDescription = "";
    out.designColors = "";
    out.designDecor = "";
    out.designNotes = "";
  }
  if (!out.invitationRsvp) out.rsvpNotes = "";
  return out;
}

export function validateCustomer(d: OrderDetails): OrderErrors {
  const e: OrderErrors = {};
  if (!d.fullName.trim()) e.fullName = "Please enter your full name.";
  else if (tooLong(d.fullName, "fullName")) e.fullName = "Please shorten your name.";
  if (!d.email.trim()) e.email = "Please enter your email address.";
  else if (!EMAIL.test(d.email.trim()) || tooLong(d.email, "email")) e.email = "Please enter a valid email address, like name@example.com.";
  if (!d.phoneNumber.trim()) e.phoneNumber = "Please enter your WhatsApp number.";
  else if (!normalizePhone(d.phoneCountry, d.phoneNumber)) {
    e.phoneNumber =
      d.phoneCountry.replace(/\D/g, "") === "60"
        ? "Please enter a valid Malaysian number, like 12-345 6789."
        : "Please check the country code and number.";
  }
  if (d.contactMethod !== "whatsapp" && d.contactMethod !== "email") e.contactMethod = "Please choose how we should contact you.";
  return e;
}

export function validateEvent(d: OrderDetails, today = todayInMalaysia()): OrderErrors {
  const e: OrderErrors = {};
  if (!(EVENT_TYPES as readonly string[]).includes(d.eventType)) e.eventType = "Please choose your event type.";
  if (!d.eventName.trim()) e.eventName = "Please give your event a name, like “Aisyah & Daniel's Wedding”.";
  else if (tooLong(d.eventName, "eventName")) e.eventName = "Please shorten the event name.";
  if (!d.eventDate) e.eventDate = "Please choose your event date.";
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(d.eventDate) || Number.isNaN(Date.parse(d.eventDate))) e.eventDate = "Please choose a valid date.";
  else if (d.eventDate < today) e.eventDate = "That date has passed. Please choose an upcoming date.";
  else if (Number(d.eventDate.slice(0, 4)) > Number(today.slice(0, 4)) + 3) e.eventDate = "Please choose a date within the next three years.";
  if (!d.venue.trim()) e.venue = "Please enter the venue or location.";
  else if (tooLong(d.venue, "venue")) e.venue = "Please shorten the venue.";
  const guests = Number(d.guestCount);
  if (!d.guestCount.trim()) e.guestCount = "Please enter an estimated number of guests.";
  else if (!/^\d+$/.test(d.guestCount.trim()) || !Number.isInteger(guests) || guests < 1 || guests > 100000)
    e.guestCount = "Please enter a whole number above 0.";
  if (tooLong(d.notes, "notes")) e.notes = `Please keep notes under ${MAX_LENGTH.notes} characters.`;
  return e;
}

/** Step 3: a real package, one of the three templates and one of that template's palettes. */
export function validatePackageStyle(d: OrderDetails): OrderErrors {
  const e: OrderErrors = {};
  if (!getPackage(d.packageId)) e.packageId = "Please choose a package.";
  if (!getEventTemplate(d.templateId)) e.templateId = "Please choose one of the three templates.";
  else if (!getPalette(d.templateId, d.paletteId)) e.paletteId = "Please choose one of this template's five color palettes.";
  return e;
}

/** Step 4: custom design brief, RSVP notes and reference images. */
export function validateAddOns(d: OrderDetails, referenceCount = 0): OrderErrors {
  const e: OrderErrors = {};
  const pkg = getPackage(d.packageId);
  if (!pkg) return e;

  if (d.customDesign) {
    if (d.designDescription.trim().length < 10) e.designDescription = "Please describe your design idea in a sentence or two.";
    else if (tooLong(d.designDescription, "designDescription")) e.designDescription = `Please keep this under ${MAX_LENGTH.designDescription} characters.`;
    if (tooLong(d.designColors, "designColors")) e.designColors = "Please shorten this.";
    if (tooLong(d.designDecor, "designDecor")) e.designDecor = "Please shorten this.";
    if (tooLong(d.designNotes, "designNotes")) e.designNotes = `Please keep notes under ${MAX_LENGTH.designNotes} characters.`;
    if (referenceCount > REFERENCE_IMAGES.maxFiles) e.references = `Please choose up to ${REFERENCE_IMAGES.maxFiles} images.`;
  } else if (referenceCount > 0) {
    e.references = "Inspiration images are only needed for Custom Design.";
  }

  if (d.invitationRsvp && tooLong(d.rsvpNotes, "rsvpNotes")) e.rsvpNotes = `Please keep this under ${MAX_LENGTH.rsvpNotes} characters.`;
  return e;
}

export function validateAgreement(d: OrderDetails): OrderErrors {
  return d.agreed ? {} : { agreed: "Please tick the box to confirm your details." };
}

export function validateOrder(d: OrderDetails, referenceCount = 0, today = todayInMalaysia()): OrderErrors {
  return {
    ...validateCustomer(d),
    ...validateEvent(d, today),
    ...validatePackageStyle(d),
    ...validateAddOns(d, referenceCount),
    ...validateAgreement(d),
  };
}

/** Checks one reference image chosen in the browser (type and size). */
export function referenceFileError(file: { type: string; size: number; name: string }): string | null {
  if (!(REFERENCE_IMAGES.types as readonly string[]).includes(file.type)) return `“${file.name}” isn't a JPG, PNG or WebP image.`;
  if (file.size === 0) return `“${file.name}” looks empty.`;
  if (file.size > REFERENCE_IMAGES.maxBytes) return `“${file.name}” is over 5 MB. Please choose a smaller image.`;
  return null;
}

/** Field names in the multipart request, so the form and server agree. */
export const FORM_KEYS = {
  references: "references",
  honeypot: "website",
  startedAt: "startedAt",
} as const;

type BooleanField = "customDesign" | "qrCards" | "audioGuestbook" | "invitationRsvp" | "agreed";

/** Serialises OrderDetails into FormData fields ("yes" or "" for booleans). */
export function appendDetails(body: FormData, d: OrderDetails) {
  for (const [key, value] of Object.entries(d)) body.append(key, typeof value === "boolean" ? (value ? "yes" : "") : String(value));
}

/** Reads the text fields of a submitted FormData into OrderDetails. */
export function detailsFromFormData(form: FormData): OrderDetails {
  const text = (key: keyof OrderDetails) => {
    const v = form.get(key);
    return typeof v === "string" ? v.replace(/\r\n/g, "\n") : "";
  };
  const flag = (key: BooleanField) => text(key) === "yes";
  return {
    fullName: text("fullName").trim(),
    email: text("email").trim(),
    phoneCountry: text("phoneCountry").trim(),
    phoneNumber: text("phoneNumber").trim(),
    contactMethod: text("contactMethod") as ContactMethod,
    eventType: text("eventType"),
    eventName: text("eventName").trim(),
    eventDate: text("eventDate"),
    venue: text("venue").trim(),
    guestCount: text("guestCount").trim(),
    notes: text("notes").trim(),
    packageId: text("packageId") as PackageId,
    templateId: text("templateId") as TemplateId,
    paletteId: text("paletteId"),
    customDesign: flag("customDesign"),
    designDescription: text("designDescription").trim(),
    designColors: text("designColors").trim(),
    designDecor: text("designDecor").trim(),
    designNotes: text("designNotes").trim(),
    qrCards: flag("qrCards"),
    audioGuestbook: flag("audioGuestbook"),
    invitationRsvp: flag("invitationRsvp"),
    rsvpNotes: text("rsvpNotes").trim(),
    agreed: flag("agreed"),
  };
}

/** The add-on choices used for pricing. */
export function addOnChoices(d: OrderDetails) {
  return { qrCards: d.qrCards, customDesign: d.customDesign, audioGuestbook: d.audioGuestbook, invitationRsvp: d.invitationRsvp };
}
