import "server-only";

// HTML and plain-text emails for a booking request: the internal order email
// to Evermory and the acknowledgement to the customer.
//
// Email clients (Gmail especially) ignore <style> blocks and web fonts, so the
// layout is a single 600px table with inline styles, system serif headings,
// and no images (so nothing breaks when images are blocked). Every value from
// the customer is HTML-escaped. Each section is built once as label/value rows
// and rendered to both HTML and plain text, so the two always match.

import { availabilityFor, CUSTOM_DESIGN, DELIVERY_NOTE, getAddOn, QR_CARDS } from "@/lib/add-ons";
import type { EventTemplate, Palette } from "@/lib/event-design";
import { accessLabel, ENQUIRY_TOTAL_NOTE, rm, type Package, type PriceBreakdown } from "@/lib/pricing";
import { displayPhone, formatEventDate, qrCardsWanted, type OrderDetails } from "./schema";

export interface OrderEmailInput {
  reference: string;
  submittedAt: Date;
  details: OrderDetails;
  phone: string; // E.164
  pkg: Package;
  template: EventTemplate;
  palette: Palette;
  price: PriceBreakdown;
  attachmentNames: string[];
}

const C = {
  burgundy: "#440512",
  red: "#570d13",
  wine: "#2b030c",
  ivory: "#f7eddd",
  cream: "#fff9f0",
  champagne: "#c5aa85",
  rose: "#8a4a52",
  ink: "#272020",
  muted: "#6b5856",
  line: "#e2d0b8",
};
const SERIF = "Georgia, 'Times New Roman', Times, serif";
const SANS = "Arial, Helvetica, sans-serif";

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Escapes and keeps the customer's line breaks. */
const html = (value: string) => escapeHtml(value).replace(/\n/g, "<br>");

/** "13 Nov 2026, 3:42 pm (Malaysia time)" */
export function formatSubmittedAt(date: Date): string {
  const text = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kuala_Lumpur",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  return `${text} (Malaysia time)`;
}

// --- Rows shared by HTML and text --------------------------------------------

/** One label/value line. `html` overrides the escaped text (links, swatches). */
interface Row {
  label: string;
  text: string;
  html?: string;
}
interface Section {
  title: string;
  rows: Row[];
}

const row = (label: string, text: string, htmlValue?: string): Row => ({ label, text, html: htmlValue });

function packageSection({ pkg }: OrderEmailInput): Section {
  return {
    title: "Package",
    rows: [
      row("Package", pkg.name),
      row("Base price", rm(pkg.price)),
      row("Media allowance", [pkg.media.allowance, pkg.media.suggested].filter(Boolean).join(". ")),
      row("Video", pkg.media.video),
      row("Retention", `Gallery and dashboard open ${accessLabel(pkg)}`),
    ],
  };
}

function templateSection({ template, palette }: OrderEmailInput): Section {
  const swatches = palette.colors
    .map(
      (hex) =>
        `<span style="display:inline-block;margin:0 6px 4px 0;font-family:${SANS};font-size:12px;font-weight:normal;color:${C.ink};white-space:nowrap;"><span style="display:inline-block;width:14px;height:14px;vertical-align:-3px;border:1px solid #cccccc;background:${hex};"></span> ${hex}</span>`,
    )
    .join("");
  return {
    title: "Template",
    rows: [
      row("Template", `${template.name} (template ${template.number})`),
      row("Color palette", `${palette.name} (${palette.id})`),
      row("Palette colors", palette.colors.join(", "), swatches),
    ],
  };
}

function qrSection({ details: d, pkg }: OrderEmailInput): Section {
  const included = availabilityFor("qr-cards", pkg.id) === "included";
  const wanted = qrCardsWanted(d);
  return {
    title: "Physical QR",
    rows: [
      row("Status", included ? `Included with ${pkg.name}` : d.qrCards ? `Paid add-on, ${rm(getAddOn("qr-cards").price ?? 0)}` : "Not requested (digital QR only)"),
      row("Size", wanted ? `${QR_CARDS.size} (${QR_CARDS.dimensions}), ${QR_CARDS.stock}` : "—"),
      row("Quantity", wanted ? `${QR_CARDS.quantity} pieces` : "—"),
      row("Delivery", wanted ? "Fee to be confirmed separately with the customer" : "—"),
    ],
  };
}

function customDesignSection({ details: d, pkg, attachmentNames }: OrderEmailInput): Section {
  const free = availabilityFor("custom-design", pkg.id) === "included";
  if (!d.customDesign) return { title: "Custom Design", rows: [row("Status", free ? `Not used (free with ${pkg.name})` : "Not selected")] };
  return {
    title: "Custom Design",
    rows: [
      row("Status", free ? `Included free with ${pkg.name}` : "Paid add-on, RM49"),
      row("Design description", d.designDescription),
      row("Preferred colors", d.designColors || "—"),
      row("Decorative preferences", d.designDecor || "—"),
      row("Additional notes", d.designNotes || "—"),
      row("Revision allowance", `Up to ${CUSTOM_DESIGN.revisions} reasonable revision rounds`),
      row("Reference images", attachmentNames.length ? `${attachmentNames.length} attached: ${attachmentNames.join(", ")}` : "None"),
    ],
  };
}

function audioSection({ details: d }: OrderEmailInput): Section {
  return {
    title: "Audio Guestbook",
    rows: [row("Status", d.audioGuestbook ? "Selected" : "Not selected"), ...(d.audioGuestbook ? [row("Price", "Enquiry required: confirm availability, location and price")] : [])],
  };
}

function rsvpSection({ details: d, pkg }: OrderEmailInput): Section {
  const free = availabilityFor("invitation-rsvp", pkg.id) === "included";
  if (!d.invitationRsvp) return { title: "Digital Invitation & RSVP", rows: [row("Status", free ? `Not used (free with ${pkg.name})` : "Not selected")] };
  return {
    title: "Digital Invitation & RSVP",
    rows: [
      row("Status", free ? `Included free with ${pkg.name}` : "Paid add-on"),
      ...(free ? [] : [row("Price", "Enquiry required")]),
      row("RSVP requirements", d.rsvpNotes || "—"),
    ],
  };
}

function customerSection({ details: d, phone }: OrderEmailInput): Section {
  return {
    title: "Customer",
    rows: [
      row("Full name", d.fullName),
      row("Email", d.email, `<a href="mailto:${escapeHtml(d.email)}" style="color:${C.red};">${escapeHtml(d.email)}</a>`),
      row("WhatsApp", displayPhone(phone), `<a href="https://wa.me/${phone.replace("+", "")}" style="color:${C.red};">${escapeHtml(displayPhone(phone))}</a>`),
      row("Preferred contact", d.contactMethod === "whatsapp" ? "WhatsApp" : "Email"),
    ],
  };
}

function eventSection({ details: d }: OrderEmailInput): Section {
  return {
    title: "Event",
    rows: [
      row("Event name", d.eventName),
      row("Event type", d.eventType),
      row("Event date", formatEventDate(d.eventDate)),
      row("Venue", d.venue),
      row("Estimated guests", d.guestCount),
      row("Customer notes", d.notes || "—"),
    ],
  };
}

/** Order summary lines: package, fixed paid add-ons, included, on enquiry, subtotal. */
function summaryLines(price: PriceBreakdown, pkg: Package): { label: string; value: string; strong?: boolean }[] {
  return [
    { label: `${pkg.name} package`, value: rm(price.packagePrice) },
    ...(price.fixed.length ? price.fixed.map((f) => ({ label: f.name, value: `+${rm(f.price)}` })) : [{ label: "Fixed paid add-ons", value: "None" }]),
    ...price.included.map((i) => ({ label: `${i.name} (included)`, value: "FREE" })),
    ...price.enquiry.map((i) => ({ label: `${i.name} (enquiry-based)`, value: "To be quoted" })),
    ...price.separate.map((s) => ({ label: `${s.name} (separate charge)`, value: "Confirmed separately" })),
    { label: "Estimated fixed subtotal", value: rm(price.total), strong: true },
  ];
}

// --- Layout pieces ------------------------------------------------------------

function shell(preheader: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>Evermory</title>
</head>
<body style="margin:0;padding:0;background:${C.ivory};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.ivory};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:${C.cream};border:1px solid ${C.line};">
<tr><td align="center" style="background:${C.burgundy};padding:28px 24px;">
<div style="font-family:${SERIF};font-size:26px;letter-spacing:8px;color:${C.ivory};">EVERMORY</div>
<div style="margin-top:6px;font-family:${SANS};font-size:11px;letter-spacing:3px;color:${C.champagne};text-transform:uppercase;">Digital event guestbook</div>
</td></tr>
${body}
<tr><td style="padding:20px 28px;border-top:1px solid ${C.line};font-family:${SANS};font-size:12px;line-height:18px;color:${C.muted};text-align:center;">
Evermory &middot; Made in Malaysia
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

function sectionHtml({ title, rows }: Section): string {
  const cells = rows
    .map(
      (r) => `<tr>
<td valign="top" style="padding:8px 12px 8px 0;width:38%;font-family:${SANS};font-size:13px;line-height:19px;color:${C.muted};border-bottom:1px solid ${C.line};">${escapeHtml(r.label)}</td>
<td valign="top" style="padding:8px 0;font-family:${SANS};font-size:14px;line-height:20px;color:${C.ink};font-weight:bold;border-bottom:1px solid ${C.line};word-break:break-word;">${r.html ?? html(r.text)}</td>
</tr>`,
    )
    .join("");
  return `<tr><td style="padding:22px 28px 0;">
<div style="font-family:${SANS};font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:${C.rose};font-weight:bold;padding-bottom:6px;border-bottom:1px solid ${C.champagne};">${escapeHtml(title)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${cells}</table>
</td></tr>`;
}

function sectionText({ title, rows }: Section): string {
  return [title.toUpperCase(), ...rows.map((r) => `${r.label}: ${r.text}`)].join("\n");
}

function totalsHtml(input: OrderEmailInput, title = "Order summary"): string {
  const lines = summaryLines(input.price, input.pkg)
    .map(
      (l) => `${l.strong ? `<tr><td colspan="2" style="border-top:1px solid ${C.champagne};font-size:0;line-height:0;height:8px;">&nbsp;</td></tr>` : ""}<tr>
<td style="padding:5px 12px 5px 0;font-family:${SANS};font-size:${l.strong ? 16 : 14}px;line-height:20px;color:${C.ivory};${l.strong ? "font-weight:bold;" : ""}">${escapeHtml(l.label)}</td>
<td align="right" valign="top" style="padding:5px 0;font-family:${SANS};font-size:${l.strong ? 22 : 14}px;color:${C.ivory};font-weight:bold;white-space:nowrap;">${escapeHtml(l.value)}</td>
</tr>`,
    )
    .join("");
  const notes = [input.price.enquiry.length ? ENQUIRY_TOTAL_NOTE : "", input.price.separate.length ? DELIVERY_NOTE : ""].filter(Boolean).join(" ");
  const note = notes
    ? `<div style="margin-top:10px;font-family:${SANS};font-size:12px;line-height:18px;color:${C.champagne};">${escapeHtml(notes)}</div>`
    : "";
  return `<tr><td style="padding:24px 28px 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.red};">
<tr><td style="padding:18px 20px;">
<div style="font-family:${SANS};font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:${C.champagne};font-weight:bold;padding-bottom:8px;">${escapeHtml(title)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${lines}</table>
${note}
</td></tr></table>
</td></tr>`;
}

function totalsText(input: OrderEmailInput): string {
  const lines = summaryLines(input.price, input.pkg).map((l) => `${l.label}: ${l.value}`);
  if (input.price.enquiry.length) lines.push(ENQUIRY_TOTAL_NOTE);
  if (input.price.separate.length) lines.push(DELIVERY_NOTE);
  return ["ORDER SUMMARY", ...lines].join("\n");
}

function paragraph(text: string, style = ""): string {
  return `<tr><td style="padding:16px 28px 0;font-family:${SANS};font-size:15px;line-height:23px;color:${C.ink};${style}">${text}</td></tr>`;
}

// --- Internal order email -------------------------------------------------------

export function internalOrderEmail(input: OrderEmailInput): { subject: string; html: string; text: string } {
  const { details: d, pkg, reference } = input;
  const subject = `[Evermory Order] ${pkg.name} — ${d.fullName}`.replace(/[\r\n]+/g, " ");
  const sections = [
    packageSection(input),
    templateSection(input),
    qrSection(input),
    customDesignSection(input),
    audioSection(input),
    rsvpSection(input),
    customerSection(input),
    eventSection(input),
  ];

  const body = [
    `<tr><td style="padding:28px 28px 0;">
<div style="font-family:${SERIF};font-size:24px;line-height:30px;color:${C.burgundy};">New booking request</div>
<div style="margin-top:6px;font-family:${SANS};font-size:14px;color:${C.muted};">Reference <strong style="color:${C.burgundy};letter-spacing:1px;">${escapeHtml(reference)}</strong> &middot; ${escapeHtml(formatSubmittedAt(input.submittedAt))}</div>
<div style="margin-top:14px;display:inline-block;padding:6px 12px;border:1px solid ${C.champagne};font-family:${SANS};font-size:12px;letter-spacing:1px;color:${C.rose};font-weight:bold;text-transform:uppercase;">Pending review &mdash; not yet confirmed</div>
</td></tr>`,
    ...sections.map(sectionHtml),
    totalsHtml(input),
    paragraph(
      `Order status: <strong>Pending review &mdash; not yet confirmed.</strong> Enquiry-based services are not priced or confirmed yet.<br>Reply to this email to reach ${escapeHtml(d.fullName)} directly.`,
      `padding-bottom:24px;font-size:14px;color:${C.muted};`,
    ),
  ].join("\n");

  const text = [
    "EVERMORY — NEW BOOKING REQUEST",
    `Reference: ${reference}`,
    `Submitted: ${formatSubmittedAt(input.submittedAt)}`,
    "Status: Pending review — not yet confirmed.",
    "",
    ...sections.flatMap((s) => [sectionText(s), ""]),
    totalsText(input),
  ].join("\n");

  return { subject, html: shell(`${pkg.name} for ${d.eventName}, ${formatEventDate(d.eventDate)}`, body), text };
}

// --- Customer acknowledgement ------------------------------------------------------

/** The customer's selected add-ons in plain words, without promising enquiry items. */
function addOnRows(input: OrderEmailInput): Row[] {
  const { details: d, pkg, price } = input;
  const rows: Row[] = [];
  if (qrCardsWanted(d)) {
    const fixed = price.fixed.find((f) => f.id === "qr-cards");
    rows.push(row("Physical QR cards", `${QR_CARDS.quantity} ${QR_CARDS.size} cards, ${fixed ? rm(fixed.price) : "included"}. ${DELIVERY_NOTE}`));
  }
  if (d.customDesign) {
    const fixed = price.fixed.find((f) => f.id === "custom-design");
    rows.push(row("Custom Design", fixed ? `${rm(fixed.price)}, up to ${CUSTOM_DESIGN.revisions} revision rounds` : `Included free, up to ${CUSTOM_DESIGN.revisions} revision rounds`));
  }
  if (d.invitationRsvp) {
    const free = availabilityFor("invitation-rsvp", pkg.id) === "included";
    rows.push(row("Digital Invitation & RSVP", free ? "Included free" : "Requested (price and details to be confirmed by our team)"));
  }
  if (d.audioGuestbook) rows.push(row("Audio Guestbook", "Requested (availability and price to be confirmed by our team)"));
  return rows.length ? rows : [row("Add-ons", "None selected")];
}

export function acknowledgementEmail(input: OrderEmailInput): { subject: string; html: string; text: string } {
  const { details: d, pkg, reference, template, palette } = input;
  const subject = "We've received your Evermory booking request.";
  const first = d.fullName.split(/\s+/)[0] || d.fullName;
  const request: Section = {
    title: "Your request",
    rows: [
      row("Order reference", reference),
      row("Package", `${pkg.name} (${rm(pkg.price)})`),
      row("Event", d.eventName),
      row("Event date", formatEventDate(d.eventDate)),
      row("Event type", d.eventType),
      row("Template", `${template.name}, ${palette.name} palette`),
    ],
  };
  const addOns: Section = { title: "Your add-ons", rows: addOnRows(input) };
  const enquiryNote = input.price.enquiry.length
    ? " Services marked as to be confirmed are not booked yet: we'll contact you about availability and pricing."
    : "";

  const body = [
    `<tr><td style="padding:30px 28px 0;font-family:${SERIF};font-size:24px;line-height:30px;color:${C.burgundy};">Hi ${escapeHtml(first)},</td></tr>`,
    paragraph("Thank you for considering Evermory for your event."),
    paragraph("We've successfully received your booking request. Our team will review your event details and design preferences and contact you shortly."),
    sectionHtml(request),
    sectionHtml(addOns),
    totalsHtml(input, "Estimate"),
    `<tr><td style="padding:22px 28px 0;"><div style="border:1px solid ${C.champagne};padding:14px 16px;font-family:${SANS};font-size:14px;line-height:21px;color:${C.ink};">Please note that this is a booking request and does not yet confirm your event booking or payment.${escapeHtml(enquiryNote)}</div></td></tr>`,
    paragraph(`Thank you,<br><span style="font-family:${SERIF};font-size:18px;color:${C.burgundy};">The Evermory Team</span>`, "padding-bottom:28px;"),
  ].join("\n");

  const text = [
    `Hi ${first},`,
    "",
    "Thank you for considering Evermory for your event.",
    "We've successfully received your booking request. Our team will review your event details and design preferences and contact you shortly.",
    "",
    sectionText(request),
    "",
    sectionText(addOns),
    "",
    totalsText(input).replace("ORDER SUMMARY", "ESTIMATE"),
    "",
    `Please note that this is a booking request and does not yet confirm your event booking or payment.${enquiryNote}`,
    "",
    "Thank you,",
    "The Evermory Team",
  ].join("\n");

  return { subject, html: shell(`Reference ${reference}: ${pkg.name} for ${d.eventName}`, body), text };
}
