"use client";

import { Check, ImagePlus, Info, Loader2, Sparkles, X } from "lucide-react";
import { useRef } from "react";
import { QrCardPreview } from "@/components/marketing/add-on-visuals";
import { addOnPriceLabel, availabilityFor, CUSTOM_DESIGN, DELIVERY_NOTE, ENQUIRY_LABEL, getAddOn, QR_CARDS } from "@/lib/add-ons";
import { MAX_LENGTH, qrCardsWanted, REFERENCE_IMAGES } from "@/lib/orders/schema";
import { getPackage, PACKAGES } from "@/lib/pricing";
import type { StepProps } from "./customer-details-step";
import { CheckCard, errorId, Field, FieldError, fieldProps, inputClass, StepHeading, textareaClass } from "./fields";

export interface ReferenceImage {
  id: string;
  file: File;
  url: string;
}

/** Step 4: physical QR cards, Custom Design, Digital Invitation & RSVP and the Audio Guestbook. */
export function AddOnsStep({
  details,
  errors,
  update,
  references,
  preparing,
  onAddReferences,
  onRemoveReference,
}: StepProps & {
  references: ReferenceImage[];
  preparing: boolean;
  onAddReferences: (files: File[]) => void;
  onRemoveReference: (id: string) => void;
}) {
  const pkg = getPackage(details.packageId) ?? PACKAGES[1];
  const qrIncluded = availabilityFor("qr-cards", pkg.id) === "included";
  const designFree = availabilityFor("custom-design", pkg.id) === "included";
  const rsvpFree = availabilityFor("invitation-rsvp", pkg.id) === "included";
  const customDesign = getAddOn("custom-design");
  const rsvp = getAddOn("invitation-rsvp");
  const audio = getAddOn("audio-guestbook");
  const qr = getAddOn("qr-cards");

  return (
    <div className="space-y-12">
      <StepHeading title="Add-ons" intro={`Make your ${pkg.name} event even more memorable. Prices on enquiry are confirmed by our team before anything is booked.`} />

      {/* Physical QR cards */}
      <section aria-labelledby="qr-title" className="space-y-4">
        <SectionTitle id="qr-title" title={qr.name} badge={qrIncluded ? `Included with ${pkg.name}` : undefined} />
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_9rem] sm:items-start">
          <div className="space-y-3">
            {qrIncluded ? (
              <p className="border border-champagne bg-cream px-4 py-3.5 text-ink">
                <span className="font-semibold text-burgundy">
                  {QR_CARDS.quantity} physical {QR_CARDS.size} QR cards are included
                </span>{" "}
                with {pkg.name}, printed with your event&apos;s QR code for the tables.
              </p>
            ) : (
              <CheckCard
                name="qrCards"
                checked={details.qrCards}
                onChange={(on) => update({ qrCards: on })}
                title={`Add ${QR_CARDS.quantity} physical ${QR_CARDS.size} QR cards`}
                aside={addOnPriceLabel("qr-cards", pkg.id)}
                detail="Your digital event QR code is already included. Add printed cards for the tables."
              />
            )}
            <ul className="grid gap-x-5 gap-y-1 sm:grid-cols-2">
              {qr.details.map((item) => (
                <li key={item} className="grid grid-cols-[0.9rem_1fr] gap-2 text-sm leading-snug text-muted">
                  <Check className="mt-0.5 size-3.5 text-rosewood" strokeWidth={2.5} aria-hidden /> {item}
                </li>
              ))}
            </ul>
            {qrCardsWanted(details) && <Note>{DELIVERY_NOTE}</Note>}
          </div>
          <QrCardPreview className="hidden sm:block" />
        </div>
      </section>

      {/* Custom Design */}
      <section aria-labelledby="design-title" className="space-y-4">
        <SectionTitle id="design-title" title="Custom Design" badge={designFree ? "Free with Signature" : undefined} />
        <CheckCard
          name="customDesign"
          checked={details.customDesign}
          onChange={(on) => update({ customDesign: on })}
          highlight={designFree}
          title={designFree ? "Yes, create my free Custom Design" : "Add Custom Design"}
          aside={designFree ? "FREE" : addOnPriceLabel("custom-design", pkg.id)}
          detail={customDesign.description}
        >
          <ul className="mt-2.5 grid gap-x-5 gap-y-1 sm:grid-cols-2">
            {customDesign.details.map((item) => (
              <li key={item} className="grid grid-cols-[0.9rem_1fr] gap-2 text-sm leading-snug text-muted">
                <Check className="mt-0.5 size-3.5 text-rosewood" strokeWidth={2.5} aria-hidden /> {item}
              </li>
            ))}
          </ul>
        </CheckCard>

        {details.customDesign && (
          <div className="space-y-7 border-l-2 border-champagne pl-4 sm:pl-6">
            <div>
              <h4 className="font-serif text-[1.4rem] text-burgundy">Your design brief</h4>
              <p className="mt-1 text-sm text-muted">{CUSTOM_DESIGN.scopeNote}</p>
            </div>
            <Field name="designDescription" label="Design description" required error={errors.designDescription}>
              <textarea
                {...fieldProps("designDescription", errors.designDescription)}
                rows={4}
                maxLength={MAX_LENGTH.designDescription}
                placeholder="Describe the look and feel you have in mind."
                value={details.designDescription}
                onChange={(e) => update({ designDescription: e.target.value })}
                className={textareaClass}
              />
            </Field>
            <Field name="designColors" label="Preferred colors" error={errors.designColors}>
              <input
                {...fieldProps("designColors", errors.designColors, false)}
                type="text"
                maxLength={MAX_LENGTH.designColors}
                placeholder="e.g. sage green, ivory and gold"
                value={details.designColors}
                onChange={(e) => update({ designColors: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field name="designDecor" label="Decorative preferences" error={errors.designDecor}>
              <input
                {...fieldProps("designDecor", errors.designDecor, false)}
                type="text"
                maxLength={MAX_LENGTH.designDecor}
                placeholder="e.g. fine florals, gold lines, songket pattern"
                value={details.designDecor}
                onChange={(e) => update({ designDecor: e.target.value })}
                className={inputClass}
              />
            </Field>
            <ReferenceUpload references={references} preparing={preparing} error={errors.references} onAdd={onAddReferences} onRemove={onRemoveReference} />
            <Field name="designNotes" label="Additional notes" error={errors.designNotes}>
              <textarea
                {...fieldProps("designNotes", errors.designNotes, false)}
                rows={3}
                maxLength={MAX_LENGTH.designNotes}
                value={details.designNotes}
                onChange={(e) => update({ designNotes: e.target.value })}
                className={textareaClass}
              />
            </Field>
          </div>
        )}
        {!details.customDesign && <FieldError id={errorId("references")} message={errors.references} />}
      </section>

      {/* Digital Invitation & RSVP */}
      <section aria-labelledby="rsvp-title" className="space-y-4">
        <SectionTitle id="rsvp-title" title={rsvp.name} badge={rsvpFree ? "Free with Signature" : undefined} />
        <CheckCard
          name="invitationRsvp"
          checked={details.invitationRsvp}
          onChange={(on) => update({ invitationRsvp: on })}
          highlight={rsvpFree}
          title={rsvpFree ? "Yes, set up my free Digital Invitation & RSVP" : `Add ${rsvp.name}`}
          aside={rsvpFree ? "FREE" : ENQUIRY_LABEL}
          detail={rsvp.description}
        />
        {details.invitationRsvp && (
          <div className="space-y-4 border-l-2 border-champagne pl-4 sm:pl-6">
            <Note>{rsvp.selectedNote}</Note>
            <Field name="rsvpNotes" label="RSVP requirements" hint="e.g. event time, dress code, questions to ask guests" error={errors.rsvpNotes}>
              <textarea
                {...fieldProps("rsvpNotes", errors.rsvpNotes, false)}
                rows={3}
                maxLength={MAX_LENGTH.rsvpNotes}
                value={details.rsvpNotes}
                onChange={(e) => update({ rsvpNotes: e.target.value })}
                className={textareaClass}
              />
            </Field>
          </div>
        )}
      </section>

      {/* Audio Guestbook */}
      <section aria-labelledby="audio-title" className="space-y-4">
        <SectionTitle id="audio-title" title={audio.name} />
        <CheckCard
          name="audioGuestbook"
          checked={details.audioGuestbook}
          onChange={(on) => update({ audioGuestbook: on })}
          title={`Add ${audio.name}`}
          aside={ENQUIRY_LABEL}
          detail={audio.description}
        />
        {details.audioGuestbook && <Note>{audio.selectedNote}</Note>}
      </section>
    </div>
  );
}

function SectionTitle({ id, title, badge }: { id: string; title: string; badge?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-line pb-2">
      <h3 id={id} className="font-serif text-[1.45rem] leading-tight text-burgundy">
        {title}
      </h3>
      {badge && (
        <span className="inline-flex items-center gap-1.5 bg-champagne px-2.5 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-wine">
          <Sparkles className="size-3" strokeWidth={2.25} aria-hidden /> {badge}
        </span>
      )}
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p role="note" className="flex items-start gap-2.5 bg-petal px-4 py-3 text-sm leading-relaxed text-ink">
      <Info className="mt-0.5 size-4 shrink-0 text-rosewood" aria-hidden /> {children}
    </p>
  );
}

function ReferenceUpload({
  references,
  preparing,
  error,
  onAdd,
  onRemove,
}: {
  references: ReferenceImage[];
  preparing: boolean;
  error?: string;
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const full = references.length >= REFERENCE_IMAGES.maxFiles;
  return (
    <div>
      <p id="references-label" className="text-[0.95rem] font-semibold text-ink">
        Inspiration images <span className="font-normal text-muted">(optional)</span>
      </p>
      <p className="mt-0.5 text-sm text-muted">Up to 3 images. JPG, PNG or WebP, 5 MB each.</p>
      <ul className="mt-3 flex flex-wrap gap-3">
        {references.map((ref) => (
          <li key={ref.id} className="relative size-24 overflow-hidden border border-line bg-paper">
            {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
            <img src={ref.url} alt={ref.file.name} className="size-full object-cover" />
            <button
              type="button"
              onClick={() => onRemove(ref.id)}
              className="group absolute right-0 top-0 flex size-11 items-start justify-end p-1"
              aria-label={`Remove ${ref.file.name}`}
            >
              {/* A 44px tap area around the small visible circle. */}
              <span className="flex size-7 items-center justify-center rounded-full bg-wine/85 text-ivory group-hover:bg-wine">
                <X className="size-4" aria-hidden />
              </span>
            </button>
          </li>
        ))}
        {!full && (
          <li>
            <button
              type="button"
              id="references"
              onClick={() => inputRef.current?.click()}
              disabled={preparing}
              aria-describedby={error ? errorId("references") : "references-label"}
              className="flex size-24 flex-col items-center justify-center gap-1.5 border border-dashed border-rosewood/60 bg-cream text-sm font-semibold text-burgundy hover:bg-petal disabled:opacity-60"
            >
              {preparing ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <ImagePlus className="size-5" aria-hidden />}
              {preparing ? "Preparing" : "Add image"}
            </button>
          </li>
        )}
      </ul>
      <input
        ref={inputRef}
        type="file"
        accept={REFERENCE_IMAGES.accept}
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) onAdd(files);
        }}
      />
      <FieldError id={errorId("references")} message={error} />
    </div>
  );
}
