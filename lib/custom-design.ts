// Custom Creation requests (the free custom template in the Signature
// package).
//
// No submission method is configured yet: there is no request endpoint and no
// contact details in lib/site-config.ts. submitCustomDesignRequest() therefore
// returns a demo result and sends nothing. To connect it later, set
// CUSTOM_REQUEST_ENDPOINT to an API route that accepts multipart form data
// with the fields below (plus an optional "reference" image file).

export const CUSTOM_REQUEST_ENDPOINT: string | null = null;

export const EVENT_TYPES = [
  "Wedding",
  "Engagement",
  "Birthday",
  "Corporate event or annual dinner",
  "Family gathering",
  "Anniversary",
  "Other celebration",
] as const;

export const DESIGN_IDEAS = [
  "Floral",
  "Minimalist",
  "Traditional Malay wedding",
  "Modern luxury",
  "Corporate branding",
  "Specific colours and typography",
];

/** Reference images: common photo formats, up to 10 MB. */
export const REFERENCE_ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif";
export const REFERENCE_MAX_BYTES = 10 * 1024 * 1024;

export interface CustomDesignRequest {
  name: string;
  email: string;
  /** Phone or WhatsApp number, e.g. 012-345 6789 or +60 12-345 6789. */
  phone: string;
  eventType: string;
  eventDate: string;
  palette: string;
  concept: string;
  notes: string;
  reference: File | null;
}

export type CustomDesignErrors = Partial<Record<keyof CustomDesignRequest, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Digits with an optional leading + and spaces, dashes or brackets; 8 to 15 digits.
const PHONE = /^\+?[\d\s()-]+$/;

export function validateCustomDesignRequest(r: CustomDesignRequest): CustomDesignErrors {
  const errors: CustomDesignErrors = {};
  if (!r.name.trim()) errors.name = "Please enter your name.";
  if (!r.email.trim()) errors.email = "Please enter your email address.";
  else if (!EMAIL.test(r.email.trim())) errors.email = "Please enter a valid email address, like name@example.com.";
  const digits = r.phone.replace(/\D/g, "");
  if (!r.phone.trim()) errors.phone = "Please enter your phone number.";
  else if (!PHONE.test(r.phone.trim()) || digits.length < 8 || digits.length > 15)
    errors.phone = "Please enter a valid phone number, like 012-345 6789.";
  if (!r.eventType) errors.eventType = "Please choose your event type.";
  if (!r.eventDate) errors.eventDate = "Please choose your event date.";
  if (r.concept.trim().length < 10) errors.concept = "Please describe your design idea in a sentence or two.";
  if (r.reference) {
    if (!r.reference.type.startsWith("image/")) errors.reference = "Please choose an image file (JPG, PNG, WebP or HEIC).";
    else if (r.reference.size > REFERENCE_MAX_BYTES) errors.reference = "That image is over 10 MB. Please choose a smaller one.";
  }
  return errors;
}

export type SubmitResult = { status: "sent" } | { status: "demo" } | { status: "error"; message: string };

export async function submitCustomDesignRequest(r: CustomDesignRequest): Promise<SubmitResult> {
  if (!CUSTOM_REQUEST_ENDPOINT) return { status: "demo" };
  const body = new FormData();
  for (const [key, value] of Object.entries(r)) {
    if (value instanceof File) body.append(key, value);
    else if (value != null) body.append(key, String(value));
  }
  try {
    const res = await fetch(CUSTOM_REQUEST_ENDPOINT, { method: "POST", body });
    return res.ok ? { status: "sent" } : { status: "error", message: "We couldn't send your request. Please try again." };
  } catch {
    return { status: "error", message: "We couldn't send your request. Please check your connection and try again." };
  }
}
