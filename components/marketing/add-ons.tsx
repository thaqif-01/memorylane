"use client";

import { Check, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState, type ComponentType } from "react";
import { ADD_ONS, availabilityFor, DELIVERY_NOTE, ENQUIRY_LABEL, getAddOn, type AddOn, type AddOnId } from "@/lib/add-ons";
import { calculateTotal, getPackage, hasPhysicalCards, PACKAGES, rm, type AddOnChoices, type PackageId } from "@/lib/pricing";
import { CustomDesignPreview, InvitationRsvpPreview, QrCardsPreview } from "./add-on-previews";

// "Make Your Memories Even More Special": the three add-ons as a catalogue of
// cards, each in its own soft colour with a sample preview. Pick a package
// first; each card then shows that package's price, an Add or Request button,
// or "Included" when the package already has it, so nothing is charged twice.
// Choices carry into /order?package=&addon=, where the server prices them
// again from lib/pricing.ts and lib/add-ons.ts.

interface CardStyle {
  label: string;
  bg: string;
  accent: string;
  text: string;
  /** Secondary text on the card background (at least 4.5:1). */
  soft: string;
  Preview: ComponentType;
}

const CARD_STYLES: Record<AddOnId, CardStyle> = {
  "qr-cards": { label: "For your tables", bg: "#E8EDE5", accent: "#A8B69C", text: "#3D493B", soft: "#526150", Preview: QrCardsPreview },
  "custom-design": { label: "Made for your event", bg: "#F3E5E3", accent: "#D6A8A9", text: "#56343C", soft: "#6E4C53", Preview: CustomDesignPreview },
  "invitation-rsvp": { label: "Before the big day", bg: "#F0ECF6", accent: "#C5B6D8", text: "#463A57", soft: "#5D516F", Preview: InvitationRsvpPreview },
};

const CHOICE_KEY: Record<AddOnId, keyof AddOnChoices> = { "qr-cards": "qrCards", "custom-design": "customDesign", "invitation-rsvp": "invitationRsvp" };

/** What a package pays for this add-on, as shown in the inclusion rows. */
function packageValue(addOn: AddOn, packageId: PackageId): string {
  if (availabilityFor(addOn.id, packageId) === "included") return "Included";
  return addOn.price === null ? "On enquiry" : `${rm(addOn.price)} optional`;
}

function AddOnCard({ addOn, packageId, selected, onToggle }: { addOn: AddOn; packageId: PackageId; selected: boolean; onToggle: () => void }) {
  const s = CARD_STYLES[addOn.id];
  const pkg = getPackage(packageId)!;
  const included = availabilityFor(addOn.id, packageId) === "included";
  const enquiry = addOn.price === null;
  const active = selected && !included;

  return (
    <li
      id={`addon-${addOn.id}`}
      className="group relative flex scroll-mt-24 flex-col rounded-2xl border p-5 transition-[transform,box-shadow,border-color] duration-300 ease-out motion-safe:hover:-translate-y-1 hover:shadow-[0_22px_44px_-30px_rgb(43_3_12/0.45)] sm:p-7 lg:row-span-8 lg:grid lg:grid-rows-subgrid lg:gap-y-0"
      style={{ background: s.bg, borderColor: active ? s.text : `${s.accent}`, boxShadow: active ? `0 0 0 1px ${s.text}` : undefined, color: s.text }}
    >
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em]" style={{ color: s.soft }}>
        {s.label}
      </p>
      <h3 className="mt-2 font-serif text-[1.85rem] leading-[1.1] sm:text-[2rem]" style={{ color: s.text }}>
        {addOn.name}
      </h3>
      <p className="mt-3 leading-relaxed" style={{ color: s.soft }}>
        {addOn.description}
      </p>

      {/* Capped below desktop so the sample art keeps its proportions on wide single-column cards. */}
      <div className="mx-auto mt-6 h-48 w-full max-w-[24rem] overflow-hidden rounded-xl border sm:h-56 lg:max-w-none" style={{ borderColor: `${s.accent}99` }}>
        <s.Preview />
      </div>

      <ul className="mt-6 space-y-2 self-start text-[0.95rem]">
        {addOn.details.map((d) => (
          <li key={d} className="grid grid-cols-[1.1rem_1fr] gap-2 leading-snug">
            <Check className="mt-0.5 size-4" strokeWidth={1.75} style={{ color: s.text }} aria-hidden />
            {d}
          </li>
        ))}
      </ul>

      {/* Price for the chosen package */}
      <div className="mt-7 border-t pt-5" style={{ borderColor: `${s.accent}` }}>
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em]" style={{ color: s.soft }}>
          With {pkg.name}
        </p>
        {included ? (
          <p className="mt-1 flex items-center gap-2 font-serif text-[1.9rem] leading-tight">
            <Sparkles className="size-5" strokeWidth={1.5} aria-hidden /> Included
          </p>
        ) : enquiry ? (
          <p className="mt-1 font-serif text-[1.55rem] leading-tight">{ENQUIRY_LABEL.replace("Price available", "Available")}</p>
        ) : (
          <p className="mt-1 font-sans text-[2.2rem] font-semibold leading-none tracking-tight tabular-nums">{rm(addOn.price!)}</p>
        )}
      </div>

      {/* Every package at a glance; the chosen one is marked. */}
      <dl className="mt-4 text-[0.9rem]">
        {PACKAGES.map((p) => {
          const current = p.id === packageId;
          return (
            <div key={p.id} className={`flex items-baseline justify-between gap-4 rounded-md px-2.5 py-1.5 ${current ? "bg-white/70 font-semibold" : ""}`}>
              <dt style={{ color: current ? s.text : s.soft }}>{p.name}</dt>
              <dd className="text-right tabular-nums">{packageValue(addOn, p.id)}</dd>
            </div>
          );
        })}
      </dl>

      <div className="mt-6">
        {addOn.id === "qr-cards" && <p className="mb-4 text-[0.82rem] leading-relaxed" style={{ color: s.soft }}>{DELIVERY_NOTE}</p>}
        {included ? (
          <p className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-dashed text-sm font-semibold" style={{ borderColor: s.accent }}>
            <Check className="size-4" strokeWidth={2} aria-hidden /> Included with {pkg.name}
          </p>
        ) : (
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={selected}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={
              selected
                ? { background: s.text, borderColor: s.text, color: "#FFFFFF", outlineColor: s.text }
                : { background: "rgb(255 255 255 / 0.65)", borderColor: s.text, color: s.text, outlineColor: s.text }
            }
          >
            {selected ? <Check className="size-4" strokeWidth={2.25} aria-hidden /> : <Plus className="size-4" aria-hidden />}
            {selected ? (enquiry ? "Requested" : "Added") : enquiry ? "Request on enquiry" : `Add for ${rm(addOn.price!)}`}
            <span className="sr-only"> {addOn.name}</span>
          </button>
        )}
      </div>
    </li>
  );
}

export function AddOnsSection({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  const [packageId, setPackageId] = useState<PackageId>(PACKAGES.find((p) => p.recommended)!.id);
  const [selected, setSelected] = useState<AddOnId[]>([]);
  const toggle = (id: AddOnId) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const pkg = getPackage(packageId)!;
  // Only add-ons this package can still add count; included ones are never charged.
  const chosen = selected.filter((id) => availabilityFor(id, packageId) === "optional");
  const choices = Object.fromEntries(ADD_ONS.map((a) => [CHOICE_KEY[a.id], chosen.includes(a.id)])) as unknown as AddOnChoices;
  const price = calculateTotal(pkg, choices);
  const orderHref = `/order?package=${packageId}${chosen.map((id) => `&addon=${id}`).join("")}`;

  const Heading = headingLevel === 1 ? "h1" : "h2";
  const SubHeading = headingLevel === 1 ? "h2" : "h3";

  return (
    <div id="add-ons" className="scroll-mt-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[0.75rem] font-semibold uppercase tracking-[0.3em] text-rosewood">Add-ons</p>
        <Heading className="mt-4 font-serif text-[2.4rem] leading-[1.05] sm:text-[3.4rem]">
          Make Your Memories <em className="italic text-rosewood">Even More Special</em>
        </Heading>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-muted">Add thoughtful details to create a more personal event experience.</p>
      </div>

      <fieldset className="mx-auto mt-10 w-full max-w-md">
        <legend className="mb-3 w-full text-center text-sm font-semibold text-ink">Show prices for my package</legend>
        <div className="grid grid-cols-3 rounded-full border border-line bg-cream p-1">
          {PACKAGES.map((p) => (
            <label
              key={p.id}
              className={`flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-full px-2 py-1 text-center transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-burgundy ${
                p.id === packageId ? "bg-burgundy text-ivory" : "text-ink hover:bg-burgundy/[0.06]"
              }`}
            >
              <input type="radio" name="addon-package" value={p.id} checked={p.id === packageId} onChange={() => setPackageId(p.id)} className="sr-only" />
              <span className="text-sm font-semibold leading-tight">{p.name}</span>
              <span className={`text-xs tabular-nums ${p.id === packageId ? "text-ivory/80" : "text-muted"}`}>{rm(p.price)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <ul className="mt-10 grid gap-5 lg:grid-cols-3 lg:gap-x-6">
        {ADD_ONS.map((addOn) => (
          <AddOnCard key={addOn.id} addOn={addOn} packageId={packageId} selected={selected.includes(addOn.id)} onToggle={() => toggle(addOn.id)} />
        ))}
      </ul>

      <div className="mx-auto mt-16 max-w-2xl border-t border-line pt-12 text-center">
        <SubHeading className="font-serif text-[2rem] leading-tight sm:text-[2.4rem]">Ready to make it yours?</SubHeading>
        <p className="mx-auto mt-3 max-w-lg text-muted">Choose the extras you love and continue to create your Evermory booking request.</p>

        <div aria-live="polite" className="mx-auto mt-6 max-w-lg text-[0.95rem] text-ink">
          <p>
            <span className="font-semibold text-burgundy">{pkg.name}</span> {rm(pkg.price)}
            {price.fixed.map((f) => (
              <span key={f.id}>
                {" "}
                + {getAddOn(f.id).name} {rm(f.price)}
              </span>
            ))}
            <span className="mx-1.5 text-muted">·</span>
            Estimated <span className="font-semibold tabular-nums text-burgundy">{rm(price.total)}</span>
          </p>
          {price.enquiry.length > 0 && <p className="mt-1 text-sm text-muted">On enquiry, not in the total: {price.enquiry.map((e) => e.name).join(", ")}.</p>}
          {hasPhysicalCards(pkg, choices) && <p className="mt-1 text-sm text-muted">{DELIVERY_NOTE}</p>}
        </div>

        <Link href={orderHref} className="mt-7 inline-flex h-12 items-center justify-center rounded-[3px] bg-burgundy px-8 font-semibold text-ivory transition-colors duration-300 hover:bg-wine">
          Start a Booking
        </Link>
      </div>
    </div>
  );
}
