import { isSameOrigin, jsonError } from "@/lib/events/http";
import { acknowledgementEmail, internalOrderEmail, type OrderEmailInput } from "@/lib/orders/email-templates";
import { clientAddress, rateLimit } from "@/lib/orders/rate-limit";
import { addOnChoices, detailsFromFormData, FORM_KEYS, normalizeOrder, normalizePhone, REFERENCE_IMAGES, validateOrder } from "@/lib/orders/schema";
import { emailConfig, sendEmail } from "@/lib/orders/send-email";
import { resolveDesign } from "@/lib/event-design";
import { calculateTotal, getPackage } from "@/lib/pricing";
import { SITE } from "@/lib/site-config";

/** Fastest a person could plausibly fill in all five steps. */
const MIN_FILL_MS = 4000;

const SEND_FAILED = `We couldn't send your booking request just now. Please try again in a moment, or email us at ${SITE.contact.email}.`;

/**
 * POST /api/orders: a booking request from /order (multipart form data).
 *
 * Everything is checked again here: fields, template and palette, add-on
 * entitlement per package, QR card size, reference images. Prices come from
 * lib/pricing.ts and lib/add-ons.ts, never from the browser; enquiry-based
 * services are listed but never priced.
 * Success is returned only after the mail service (Gmail or Resend, see
 * lib/orders/send-email.ts) accepts the internal order email.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Please send your request from the Evermory order page.", 403);

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > REFERENCE_IMAGES.maxRequestBytes) {
    return jsonError("Your request is too large. Please remove a reference image or choose smaller ones.", 413);
  }

  const wait = rateLimit(clientAddress(request));
  if (wait) {
    return Response.json(
      { error: `Too many booking requests from this connection. Please try again in ${Math.ceil(wait / 60)} minutes.` },
      { status: 429, headers: { "Retry-After": String(wait), "Cache-Control": "no-store" } },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError("We couldn't read your booking request. Please try again.", 400);
  }

  // Spam checks: the hidden field must be empty, and the form can't have been
  // filled in faster than a person could.
  const honeypot = form.get(FORM_KEYS.honeypot);
  const startedAt = Number(form.get(FORM_KEYS.startedAt));
  if ((typeof honeypot === "string" && honeypot.trim()) || !Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return jsonError("We couldn't accept this request. Please try again.", 400);
  }

  // Answers that don't apply to the chosen package (e.g. a QR printing flag on
  // Memories) are cleared first, so they can never affect the order or price.
  const details = normalizeOrder(detailsFromFormData(form));
  const files = form.getAll(FORM_KEYS.references).filter((v): v is File => typeof v !== "string");
  const fieldErrors = validateOrder(details, files.length);
  if (Object.keys(fieldErrors).length) {
    return Response.json({ error: "Please check the highlighted details.", fieldErrors }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  const pkg = getPackage(details.packageId)!;
  const price = calculateTotal(pkg, addOnChoices(details));
  const { template, palette } = resolveDesign(details.templateId, details.paletteId);
  const phone = normalizePhone(details.phoneCountry, details.phoneNumber)!;

  // Reference images: count, size, declared type and the file's real signature.
  const attachments: { filename: string; content: string }[] = [];
  for (const [index, file] of files.entries()) {
    if (file.size === 0 || file.size > REFERENCE_IMAGES.maxBytes) {
      return Response.json({ error: "Please check your reference images.", fieldErrors: { references: "Each image must be under 5 MB." } }, { status: 400 });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = sniffImage(bytes);
    if (!kind || !(REFERENCE_IMAGES.types as readonly string[]).includes(file.type)) {
      return Response.json(
        { error: "Please check your reference images.", fieldErrors: { references: "Reference images must be JPG, PNG or WebP files." } },
        { status: 400 },
      );
    }
    attachments.push({ filename: `reference-${index + 1}.${kind}`, content: Buffer.from(bytes).toString("base64") });
  }

  const { config, missing } = emailConfig();
  if (!config) {
    console.error(`[orders] Email is not configured. Missing: ${missing.join(", ")}`);
    return jsonError(`Online booking isn't available right now. Please email us at ${SITE.contact.email} and we'll help you directly.`, 503);
  }

  const reference = orderReference();
  const input: OrderEmailInput = {
    reference,
    submittedAt: new Date(),
    details,
    phone,
    pkg,
    template,
    palette,
    price,
    attachmentNames: attachments.map((a) => a.filename),
  };

  const internal = internalOrderEmail(input);
  const sent = await sendEmail(config, {
    to: config.orderTo,
    replyTo: details.email,
    subject: internal.subject,
    html: internal.html,
    text: internal.text,
    attachments,
    idempotencyKey: `order-${reference}`,
  });
  if (!sent.ok) {
    // Status and the mail service's error only: no customer details in the logs.
    console.error(`[orders] Order email rejected: ${sent.status} ${sent.code}: ${sent.message.slice(0, 200)}`);
    return jsonError(SEND_FAILED, 502);
  }

  // The request reached Evermory; now tell the customer. A failure here
  // doesn't undo the booking request, so it is reported but not an error.
  const ack = acknowledgementEmail(input);
  const ackSent = await sendEmail(config, {
    to: details.email,
    replyTo: config.orderTo,
    subject: ack.subject,
    html: ack.html,
    text: ack.text,
    idempotencyKey: `ack-${reference}`,
  });
  if (!ackSent.ok) console.error(`[orders] Acknowledgement rejected: ${ackSent.status} ${ackSent.code}`);

  return Response.json(
    {
      reference,
      packageName: pkg.name,
      templateName: template.name,
      paletteName: palette.name,
      enquiryItems: price.enquiry.map((e) => e.name),
      deliverySeparate: price.separate.length > 0,
      eventName: details.eventName,
      eventDate: details.eventDate,
      total: price.total,
      email: details.email,
      acknowledgementSent: ackSent.ok,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** EVM-261113-K7QF: date in Malaysia plus four random characters. */
function orderReference(): string {
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur", year: "2-digit", month: "2-digit", day: "2-digit" })
    .format(new Date())
    .replace(/-/g, "");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const random = Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => alphabet[n % alphabet.length]).join("");
  return `EVM-${date}-${random}`;
}

/** Identifies JPEG, PNG and WebP from their first bytes. */
function sniffImage(b: Uint8Array): "jpg" | "png" | "webp" | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a)
    return "png";
  if (
    b.length >= 12 &&
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
  )
    return "webp";
  return null;
}
