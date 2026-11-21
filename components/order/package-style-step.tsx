"use client";

import { Check } from "lucide-react";
import { InvitationPhonePreview } from "@/components/event/invitation-preview-card";
import { PalettePicker, PaletteSwatches } from "@/components/event/palette-picker";
import { availabilityFor } from "@/lib/add-ons";
import { EVENT_TEMPLATES, getEventTemplate, getPalette, type TemplateId } from "@/lib/event-design";
import { coverImages } from "@/lib/image-assets";
import { accessLabel, getPackage, PACKAGES, PROMO, promoFor, rm, type Package, type PackageId } from "@/lib/pricing";
import type { EventCategory, ImageAsset } from "@/lib/types";
import type { StepProps } from "./customer-details-step";
import { ChoiceCard, errorId, FieldError, StepHeading } from "./fields";

/** Wording and sample cover for the live preview, from the event type in step 2. */
function previewFor(eventType: string): { category: EventCategory; cover: ImageAsset } {
  if (eventType === "Birthday") return { category: "birthday", cover: coverImages.birthday };
  if (eventType === "Corporate event" || eventType === "Annual dinner") return { category: "annual-dinner", cover: coverImages.annualDinner };
  if (eventType === "Wedding" || eventType === "Engagement" || eventType === "Anniversary") return { category: "special-event", cover: coverImages.wedding };
  return { category: "special-event", cover: coverImages.specialEvents };
}

/** Step 3: package, then one template and one of its five palettes, with a live preview. */
export function PackageStyleStep({ details, errors, update }: StepProps) {
  const pkg = getPackage(details.packageId) ?? PACKAGES[1];
  const template = getEventTemplate(details.templateId);
  const palette = template ? (getPalette(template.id, details.paletteId) ?? template.palettes[0]) : null;
  const preview = previewFor(details.eventType);

  /**
   * Switching package never adds a charge silently. A service the new
   * package includes free is switched on; one that was free before but would
   * now cost money is switched off; anything else keeps the customer's choice.
   * (QR cards keep the choice too: packages that include cards ignore it.)
   */
  const choosePackage = (id: string) => {
    const next = getPackage(id);
    if (!next || next.id === details.packageId) return;
    const carry = (addOn: "custom-design" | "invitation-rsvp", current: boolean) => {
      if (availabilityFor(addOn, next.id) === "included") return true;
      if (availabilityFor(addOn, details.packageId) === "included") return false;
      return current;
    };
    update({
      packageId: next.id as PackageId,
      customDesign: carry("custom-design", details.customDesign),
      invitationRsvp: carry("invitation-rsvp", details.invitationRsvp),
    });
  };

  return (
    <div className="space-y-10">
      <StepHeading title="Package & style" intro="Choose a package, a template and the color palette you love. Any template suits any event." />

      <fieldset>
        <legend className="text-[0.95rem] font-semibold text-ink">Package</legend>
        <div className="mt-2 grid gap-3">
          {PACKAGES.map((p) => (
            <ChoiceCard
              key={p.id}
              name="packageId"
              value={p.id}
              checked={details.packageId === p.id}
              onChange={choosePackage}
              title={
                <span className="inline-flex flex-wrap items-center gap-2">
                  {p.name}
                  {p.recommended && <Tag>Recommended</Tag>}
                  {p.premium && <Tag>Free Custom Design &amp; Invitation</Tag>}
                </span>
              }
              aside={<PackagePrice pkg={p} />}
              detail={`${p.media.allowance} · ${p.media.video} · ${p.accessDays}-day access${
                availabilityFor("qr-cards", p.id) === "included" ? " · 100 A7 QR cards" : ""
              }`}
            />
          ))}
        </div>
      </fieldset>

      <dl className="grid gap-x-8 gap-y-4 border-y border-line py-5 sm:grid-cols-2">
        <Spec label="Media allowance" value={pkg.media.allowance} note={pkg.media.suggested} />
        <Spec label="Video" value={pkg.media.video} />
        <Spec label="Post-event access" value={accessLabel(pkg)} />
        <Spec
          label="Physical QR cards"
          value={availabilityFor("qr-cards", pkg.id) === "included" ? "100 A7 cards included" : "Digital QR code included"}
          note={availabilityFor("qr-cards", pkg.id) === "included" ? "Delivery charges may apply" : "100 printed A7 cards available for RM30"}
        />
      </dl>

      <fieldset aria-describedby={errors.templateId ? errorId("templateId") : undefined}>
        <legend className="text-[0.95rem] font-semibold text-ink">Template</legend>
        <ul className="mt-2 grid gap-3 sm:grid-cols-3">
          {EVENT_TEMPLATES.map((t) => {
            const selected = details.templateId === t.id;
            const shown = selected && palette ? palette : t.palettes[0];
            return (
              <li key={t.id}>
                <label
                  className={`flex h-full cursor-pointer flex-col border bg-card px-4 py-3.5 transition-colors focus-within:ring-2 focus-within:ring-rosewood/40 ${
                    selected ? "border-burgundy ring-1 ring-burgundy" : "border-line hover:border-rosewood/60"
                  }`}
                >
                  <input
                    type="radio"
                    name="templateId"
                    id={t.id === EVENT_TEMPLATES[0].id ? "templateId" : undefined}
                    value={t.id}
                    checked={selected}
                    onChange={() => update({ templateId: t.id as TemplateId, paletteId: t.palettes[0].id })}
                    className="sr-only"
                  />
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink">{t.name}</span>
                    <span
                      aria-hidden
                      className={`flex size-5 items-center justify-center rounded-full border ${selected ? "border-burgundy bg-burgundy text-ivory" : "border-line"}`}
                    >
                      {selected && <Check className="size-3" strokeWidth={3} />}
                    </span>
                  </span>
                  <span className="mt-1 text-sm leading-snug text-muted">{t.elements.slice(0, 2).join(" · ")}</span>
                  <PaletteSwatches palette={shown} size="sm" className="mt-2.5" />
                  <span className="mt-1 text-xs text-muted">Included · 5 palettes</span>
                </label>
              </li>
            );
          })}
        </ul>
        <FieldError id={errorId("templateId")} message={errors.templateId} />
      </fieldset>

      {template && palette && (
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_17rem] md:items-start">
          <div>
            <PalettePicker
              template={template}
              value={palette.id}
              onChange={(id) => update({ paletteId: id })}
              legend={`${template.name} color palette`}
              name="paletteId"
            />
            <FieldError id={errorId("paletteId")} message={errors.paletteId} />
          </div>
          <figure>
            <InvitationPhonePreview
              className="mx-auto"
              templateId={template.id}
              paletteId={palette.id}
              category={preview.category}
              content={{
                name: details.eventName || "Your event",
                hosts: details.eventName || "Your event",
                date: details.eventDate || "2027-01-01",
                venue: details.venue || "Your venue",
                welcomeMessage: "",
                cover: preview.cover,
              }}
            />
            <figcaption className="mt-2 text-center text-xs text-muted">
              Live preview: {template.name} in {palette.name}. Your own cover photo replaces the sample.
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}

/** "RM79" with the usual price struck through above it during the launch promo. */
function PackagePrice({ pkg }: { pkg: Package }) {
  const promo = promoFor(pkg);
  if (!promo) return rm(pkg.price);
  return (
    <span className="flex flex-col items-end leading-tight">
      <s className="text-[0.8rem] font-medium text-muted decoration-[#b3343f] decoration-2">
        <span className="sr-only">Usual price </span>
        {rm(promo.regular)}
      </s>
      <span>
        <span className="sr-only">{PROMO.label} price </span>
        {rm(pkg.price)}
      </span>
    </span>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="bg-petal px-2 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-rosewood">{children}</span>;
}

function Spec({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div>
      <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-rosewood">{label}</dt>
      <dd className="mt-0.5 font-semibold text-ink">
        {value}
        {note && <span className="block text-sm font-normal text-muted">{note}</span>}
      </dd>
    </div>
  );
}
