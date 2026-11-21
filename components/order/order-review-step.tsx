"use client";

import type { ReactNode } from "react";
import { PaletteSwatches } from "@/components/event/palette-picker";
import { addOnPriceLabel, availabilityFor, CUSTOM_DESIGN, QR_CARDS } from "@/lib/add-ons";
import { getEventTemplate, getPalette } from "@/lib/event-design";
import { displayPhone, formatEventDate, normalizePhone, qrCardsWanted, type OrderDetails, type OrderErrors } from "@/lib/orders/schema";
import { accessLabel, getPackage, PACKAGES, PROMO, promoFor, rm } from "@/lib/pricing";
import { errorId, FieldError, StepHeading } from "./fields";
import { PriceSummary } from "./price-summary";

export const AGREEMENT_TEXT =
  "I confirm that the information provided is accurate and agree to be contacted by Evermory regarding this booking request.";

export function OrderReviewStep({
  details,
  errors,
  referenceCount,
  onEdit,
  onAgree,
}: {
  details: OrderDetails;
  errors: OrderErrors;
  referenceCount: number;
  onEdit: (step: number) => void;
  onAgree: (agreed: boolean) => void;
}) {
  const pkg = getPackage(details.packageId) ?? PACKAGES[1];
  const promo = promoFor(pkg);
  const phone = normalizePhone(details.phoneCountry, details.phoneNumber);
  const template = getEventTemplate(details.templateId);
  const palette = getPalette(details.templateId, details.paletteId);
  const qrIncluded = availabilityFor("qr-cards", pkg.id) === "included";

  return (
    <div className="space-y-8">
      <StepHeading title="Review & submit" intro="Please check everything before sending your request." />

      <ReviewGroup title="Customer" onEdit={() => onEdit(0)}>
        <Row label="Name" value={details.fullName} />
        <Row label="Email" value={details.email} />
        <Row label="WhatsApp" value={phone ? displayPhone(phone) : details.phoneNumber} />
        <Row label="Preferred contact" value={details.contactMethod === "whatsapp" ? "WhatsApp" : "Email"} />
      </ReviewGroup>

      <ReviewGroup title="Event" onEdit={() => onEdit(1)}>
        <Row label="Event name" value={details.eventName} />
        <Row label="Event type" value={details.eventType} />
        <Row label="Date" value={details.eventDate ? formatEventDate(details.eventDate) : ""} />
        <Row label="Venue" value={details.venue} />
        <Row label="Estimated guests" value={details.guestCount} />
        {details.notes && <Row label="Notes" value={details.notes} />}
      </ReviewGroup>

      <ReviewGroup title="Package & style" onEdit={() => onEdit(2)}>
        <Row label="Package" value={`${pkg.name} · ${rm(pkg.price)}${promo ? ` (${PROMO.label}, usually ${rm(promo.regular)})` : ""}`} />
        <Row label="Media" value={[pkg.media.allowance, pkg.media.video].join(" · ")} />
        <Row label="Access" value={accessLabel(pkg)} />
        <Row label="Template" value={template?.name ?? ""} />
        <Row
          label="Color palette"
          value={
            palette ? (
              <span className="inline-flex flex-wrap items-center gap-2.5">
                {palette.name} <PaletteSwatches palette={palette} size="sm" />
              </span>
            ) : (
              ""
            )
          }
        />
      </ReviewGroup>

      <ReviewGroup title="Add-ons" onEdit={() => onEdit(3)}>
        <Row
          label="Physical QR cards"
          value={
            qrCardsWanted(details)
              ? `${QR_CARDS.quantity} cards, ${QR_CARDS.size} (${QR_CARDS.dimensions}) · ${qrIncluded ? "Included" : addOnPriceLabel("qr-cards", pkg.id)}`
              : "Not requested (digital QR code included)"
          }
        />
        <Row label="Custom Design" value={details.customDesign ? addOnPriceLabel("custom-design", pkg.id) : "Not selected"} />
        {details.customDesign && (
          <>
            <Row label="Design description" value={details.designDescription} />
            {details.designColors && <Row label="Preferred colors" value={details.designColors} />}
            {details.designDecor && <Row label="Decorative preferences" value={details.designDecor} />}
            <Row label="Inspiration images" value={referenceCount ? `${referenceCount} attached` : "None"} />
            {details.designNotes && <Row label="Additional notes" value={details.designNotes} />}
            <Row label="Revisions" value={`Up to ${CUSTOM_DESIGN.revisions} reasonable revision rounds`} />
          </>
        )}
        <Row label="Digital Invitation" value={details.invitationRsvp ? addOnPriceLabel("invitation-rsvp", pkg.id) : "Not selected"} />
        {details.invitationRsvp && details.rsvpNotes && <Row label="Invitation and RSVP / Wish requirements" value={details.rsvpNotes} />}
      </ReviewGroup>

      <div className="bg-burgundy px-5 py-6 text-ivory sm:px-7">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-champagne">Order summary</p>
        <div className="mt-4">
          <PriceSummary details={details} tone="dark" />
        </div>
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 border border-line bg-card px-4 py-4">
          <input
            type="checkbox"
            name="agreed"
            checked={details.agreed}
            onChange={(e) => onAgree(e.target.checked)}
            aria-invalid={errors.agreed ? true : undefined}
            aria-describedby={errors.agreed ? errorId("agreed") : undefined}
            className="mt-0.5 size-5 shrink-0 accent-burgundy"
          />
          <span className="leading-relaxed text-ink">
            {AGREEMENT_TEXT}
            <span className="text-danger" aria-hidden>
              {" "}
              *
            </span>
          </span>
        </label>
        <FieldError id={errorId("agreed")} message={errors.agreed} />
      </div>

      <p className="text-sm text-muted">
        This sends a booking request, not a payment. Your booking and any enquiry-based services are confirmed after our team reviews the details and contacts
        you.
      </p>
    </div>
  );
}

function ReviewGroup({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-4">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-serif text-[1.35rem] text-burgundy">{title}</h3>
        <button type="button" onClick={onEdit} className="inline-flex min-h-11 items-center text-sm font-semibold text-burgundy underline underline-offset-4">
          Edit<span className="sr-only"> {title.toLowerCase()}</span>
        </button>
      </div>
      <dl className="mt-1 divide-y divide-line/70">{children}</dl>
    </section>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid gap-0.5 py-2.5 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="whitespace-pre-line break-words font-medium text-ink">{value || "—"}</dd>
    </div>
  );
}
