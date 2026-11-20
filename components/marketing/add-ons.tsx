"use client";

import {
  CalendarDays,
  Check,
  Contact,
  MessageCircleHeart,
  Music,
  Navigation,
  Palette,
  Plus,
  Sparkles,
  Timer,
  Truck,
  UserCheck,
  Users,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState, type ComponentType } from "react";
import { ADD_ONS, availabilityFor, DELIVERY_NOTE, getAddOn, INVITATION_FEATURES, type AddOn, type AddOnId, type InvitationFeatureId } from "@/lib/add-ons";
import { calculateTotal, getPackage, hasPhysicalCards, PACKAGES, rm, type AddOnChoices, type PackageId } from "@/lib/pricing";
import { CustomDesignPreview, QrCardsPreview } from "./add-on-previews";
import { InvitationDemo, type InvitationDemoHandle } from "./invitation-demo";

// "Make Your Memories Even More Special": the three add-ons as a catalogue of
// wide horizontal sections, each in its own soft colour. Text and features on
// the left, the sample visual on the right, and a price bar along the bottom.
// Pick a package first; each section then shows that package's price, an Add
// or Request button, or "Included" when the package already has it, so
// nothing is charged twice. Choices carry into /order?package=&addon=, where
// the server prices them again from lib/pricing.ts and lib/add-ons.ts.

interface SectionStyle {
  label: string;
  bg: string;
  /** Panel behind the sample visual. */
  panel: string;
  accent: string;
  text: string;
  /** Secondary text on the section background (at least 4.5:1). */
  soft: string;
  /** The sample visual. The Digital Invitation uses its interactive demo instead. */
  Preview?: ComponentType;
}

const SECTION_STYLES: Record<AddOnId, SectionStyle> = {
  "qr-cards": { label: "For your tables", bg: "#E8EDE5", panel: "#DCE4D5", accent: "#A8B69C", text: "#3D493B", soft: "#4A5948", Preview: QrCardsPreview },
  "custom-design": { label: "Made for your event", bg: "#F3E5E3", panel: "#EBD5D2", accent: "#D6A8A9", text: "#56343C", soft: "#66434B", Preview: CustomDesignPreview },
  "invitation-rsvp": { label: "Before the big day", bg: "#F0ECF6", panel: "#E4DCEE", accent: "#C5B6D8", text: "#463A57", soft: "#554A66" },
};

const FEATURE_ICONS: Record<InvitationFeatureId, LucideIcon> = {
  calendar: CalendarDays,
  contacts: Contact,
  countdown: Timer,
  navigation: Navigation,
  song: Music,
  effects: Sparkles,
  attendance: UserCheck,
  "rsvp-wish": MessageCircleHeart,
  "guest-list": Users,
};

const CHOICE_KEY: Record<AddOnId, keyof AddOnChoices> = { "qr-cards": "qrCards", "custom-design": "customDesign", "invitation-rsvp": "invitationRsvp" };

/** What a package pays for this add-on, as shown in the package row. */
function packageValue(addOn: AddOn, packageId: PackageId): string {
  if (availabilityFor(addOn.id, packageId) === "included") return "Included";
  return addOn.price === null ? "Upon enquiry" : `${rm(addOn.price)} optional`;
}

function FeatureList({ addOn, s }: { addOn: AddOn; s: SectionStyle }) {
  // The own-design option has its own callout below, so it is left out here.
  const items = addOn.details.filter((d) => d !== addOn.ownDesign?.title);
  return (
    <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
      {items.map((d) => (
        <li key={d} className="grid grid-cols-[1.25rem_1fr] gap-2.5 text-[1rem] leading-[1.5]" style={{ color: s.text }}>
          <Check className="mt-[0.2rem] size-[1.1rem]" strokeWidth={2} aria-hidden />
          {d}
        </li>
      ))}
    </ul>
  );
}

/** The nine features. Each one shows itself on the demo phone when tapped. */
function InvitationFeatures({ s, current, onShow }: { s: SectionStyle; current: InvitationFeatureId | null; onShow: (id: InvitationFeatureId) => void }) {
  return (
    <ol className="grid grid-cols-1 gap-2.5 min-[30rem]:grid-cols-2 xl:grid-cols-3">
      {INVITATION_FEATURES.map((f) => {
        const Icon = FEATURE_ICONS[f.id];
        const on = current === f.id;
        return (
          <li key={f.id}>
            <button
              type="button"
              onClick={() => onShow(f.id)}
              aria-pressed={on}
              className="flex h-full w-full gap-3 rounded-xl p-3.5 text-left transition-[background-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ background: on ? "#FFFFFF" : "rgb(255 255 255 / 0.6)", boxShadow: on ? `inset 0 0 0 1.5px ${s.text}` : undefined, outlineColor: s.text }}
            >
              <span
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-300"
                style={on ? { background: s.text, color: "#FFFFFF" } : { background: s.panel, color: s.text }}
              >
                <Icon className="size-[1.1rem]" strokeWidth={1.75} aria-hidden />
              </span>
              <span>
                <span className="block text-[1rem] font-semibold leading-tight" style={{ color: s.text }}>
                  {f.label}
                </span>
                <span className="mt-1 block text-[0.88rem] leading-snug" style={{ color: s.soft }}>
                  {f.text}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function AddOnSection({
  addOn,
  packageId,
  selected,
  onToggle,
  headingLevel,
}: {
  addOn: AddOn;
  packageId: PackageId;
  selected: boolean;
  onToggle: () => void;
  headingLevel: 2 | 3;
}) {
  const s = SECTION_STYLES[addOn.id];
  const pkg = getPackage(packageId)!;
  const included = availabilityFor(addOn.id, packageId) === "included";
  const enquiry = addOn.price === null;
  const active = selected && !included;
  const invitation = addOn.id === "invitation-rsvp";
  const demo = useRef<InvitationDemoHandle>(null);
  const [feature, setFeature] = useState<InvitationFeatureId | null>(null);
  const showFeature = (id: InvitationFeatureId) => {
    setFeature(id);
    demo.current?.show(id);
  };
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const SubHeading = headingLevel === 2 ? "h3" : "h4";
  const titleId = `addon-${addOn.id}-title`;

  return (
    <li
      id={`addon-${addOn.id}`}
      aria-labelledby={titleId}
      className="cv-auto scroll-mt-24 overflow-hidden rounded-[1.75rem] border transition-[box-shadow,border-color] duration-300 [--cv-h:1200px]"
      style={{ background: s.bg, borderColor: active ? s.text : s.accent, boxShadow: active ? `0 0 0 1px ${s.text}` : undefined, color: s.text }}
    >
      <div className={`group grid lg:grid-rows-[auto_1fr] ${invitation ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]"}`}>
        {/* Title and description */}
        <div className="px-6 pt-8 sm:px-10 sm:pt-10 lg:col-start-1 lg:row-start-1 lg:pl-12 lg:pr-6 lg:pt-12">
          <p className="text-[0.82rem] font-semibold uppercase tracking-[0.14em]" style={{ color: s.soft }}>
            {s.label}
          </p>
          <Heading id={titleId} className="mt-2 font-serif text-[2.35rem] leading-[1.05] sm:text-[2.9rem]" style={{ color: s.text }}>
            {addOn.name}
          </Heading>
          <p className="mt-4 max-w-[36rem] text-[1.1rem] leading-relaxed" style={{ color: s.text }}>
            {addOn.description}
          </p>
        </div>

        {/* Sample visual */}
        <div className="px-4 pt-7 sm:px-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:py-8 lg:pl-2 lg:pr-8">
          {invitation ? (
            <div className="flex h-full items-center justify-center rounded-[1.4rem] px-3 py-8 sm:px-8" style={{ background: s.panel }}>
              <InvitationDemo ref={demo} />
            </div>
          ) : (
            <div className="h-[19rem] overflow-hidden rounded-[1.4rem] sm:h-[25rem] lg:h-full lg:min-h-[25rem]" style={{ background: s.panel }}>
              {s.Preview && <s.Preview />}
            </div>
          )}
        </div>

        {/* Features */}
        <div className="px-6 pb-8 pt-8 sm:px-10 lg:col-start-1 lg:row-start-2 lg:pb-12 lg:pl-12 lg:pr-6">
          <SubHeading className="mb-4 text-[0.82rem] font-semibold uppercase tracking-[0.14em]" style={{ color: s.soft }}>
            {invitation ? "Interactive features" : "What's included"}
          </SubHeading>
          {invitation && (
            <p className="-mt-2 mb-4 text-[0.95rem]" style={{ color: s.soft }}>
              Tap a feature to see it on the sample invitation.
            </p>
          )}
          {invitation ? <InvitationFeatures s={s} current={feature} onShow={showFeature} /> : <FeatureList addOn={addOn} s={s} />}

          {addOn.ownDesign && (
            <div className="mt-5 flex gap-3.5 rounded-xl border border-dashed p-4" style={{ borderColor: s.text, background: "rgb(255 255 255 / 0.45)" }}>
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-white" style={{ background: s.text }}>
                {invitation ? <Palette className="size-[1.1rem]" strokeWidth={1.75} aria-hidden /> : <WandSparkles className="size-[1.1rem]" strokeWidth={1.75} aria-hidden />}
              </span>
              <span>
                <span className="block text-[1.02rem] font-semibold leading-tight">{addOn.ownDesign.title}</span>
                <span className="mt-1 block text-[0.95rem] leading-relaxed" style={{ color: s.soft }}>
                  {addOn.ownDesign.text}
                </span>
              </span>
            </div>
          )}

          {addOn.id === "qr-cards" && (
            <p className="mt-5 flex gap-2.5 text-[0.95rem] leading-relaxed" style={{ color: s.soft }}>
              <Truck className="mt-0.5 size-[1.1rem] shrink-0" strokeWidth={1.75} aria-hidden />
              {DELIVERY_NOTE}
            </p>
          )}
        </div>
      </div>

      {/* Price bar: this package's price, every package at a glance, and the action. */}
      <div
        className="grid gap-5 border-t px-6 py-6 sm:px-10 lg:grid-cols-[minmax(11rem,auto)_1fr_minmax(15rem,auto)] lg:items-center lg:gap-8 lg:px-12"
        style={{ borderColor: s.accent, background: "rgb(255 255 255 / 0.4)" }}
      >
        <div aria-live="polite">
          <p className="text-[0.85rem] font-semibold" style={{ color: s.soft }}>
            With {pkg.name}
          </p>
          {included ? (
            <p className="mt-0.5 flex items-center gap-2 font-serif text-[2rem] leading-tight">
              <Sparkles className="size-5" strokeWidth={1.5} aria-hidden /> Included
            </p>
          ) : enquiry ? (
            <p className="mt-0.5 font-serif text-[1.6rem] leading-tight">Available upon enquiry</p>
          ) : (
            <p className="mt-0.5 font-sans text-[2.4rem] font-semibold leading-none tracking-tight tabular-nums">{rm(addOn.price!)}</p>
          )}
        </div>

        <dl className="grid grid-cols-3 gap-1.5 text-center">
          {PACKAGES.map((p) => {
            const current = p.id === packageId;
            return (
              <div
                key={p.id}
                className="rounded-lg px-2 py-2"
                style={current ? { background: "#FFFFFF", boxShadow: `inset 0 0 0 1.5px ${s.text}` } : { background: "rgb(255 255 255 / 0.45)" }}
              >
                <dt className="text-[0.85rem] font-semibold" style={{ color: s.text }}>
                  {p.name}
                </dt>
                <dd className="mt-0.5 text-[0.85rem] tabular-nums" style={{ color: s.soft }}>
                  {packageValue(addOn, p.id)}
                </dd>
              </div>
            );
          })}
        </dl>

        {included ? (
          <p className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-xl border border-dashed px-6 text-[0.95rem] font-semibold" style={{ borderColor: s.text }}>
            <Check className="size-4" strokeWidth={2.25} aria-hidden /> Included with {pkg.name}
          </p>
        ) : (
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={selected}
            className="inline-flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-6 text-[0.95rem] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={
              selected
                ? { background: s.text, borderColor: s.text, color: "#FFFFFF", outlineColor: s.text }
                : { background: "rgb(255 255 255 / 0.8)", borderColor: s.text, color: s.text, outlineColor: s.text }
            }
          >
            {selected ? <Check className="size-4" strokeWidth={2.25} aria-hidden /> : <Plus className="size-4" aria-hidden />}
            {selected ? (enquiry ? "Enquiry added" : "Added") : enquiry ? "Request on enquiry" : `Add for ${rm(addOn.price!)}`}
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
        <p className="inline-flex items-center gap-2.5 rounded-full border border-burgundy/25 bg-cream px-4 py-1.5 text-[0.85rem] font-bold uppercase tracking-[0.18em] text-burgundy">
          <span aria-hidden className="size-1.5 rounded-full bg-rosewood" />
          Add-ons
        </p>
        <Heading className="mt-5 font-serif text-[2.7rem] leading-[1.02] tracking-[-0.01em] sm:text-[3.6rem]">
          Make It <em className="font-normal italic text-rosewood">Yours.</em>
        </Heading>
        <p className="mx-auto mt-4 max-w-xl text-[1.12rem] leading-relaxed text-muted">Thoughtful extras for a more personal event experience.</p>
      </div>

      <fieldset className="mx-auto mt-10 w-full max-w-md">
        <legend className="mb-3 w-full text-center text-[0.95rem] font-semibold text-ink">Show prices for my package</legend>
        <div className="grid grid-cols-3 rounded-full border border-line bg-cream p-1">
          {PACKAGES.map((p) => (
            <label
              key={p.id}
              className={`flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-full px-2 py-1 text-center transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-burgundy ${
                p.id === packageId ? "bg-burgundy text-ivory" : "text-ink hover:bg-burgundy/[0.06]"
              }`}
            >
              <input type="radio" name="addon-package" value={p.id} checked={p.id === packageId} onChange={() => setPackageId(p.id)} className="sr-only" />
              <span className="text-[0.95rem] font-semibold leading-tight">{p.name}</span>
              <span className={`text-[0.8rem] tabular-nums ${p.id === packageId ? "text-ivory/85" : "text-muted"}`}>{rm(p.price)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <ul className="mt-10 space-y-6 lg:space-y-8">
        {ADD_ONS.map((addOn) => (
          <AddOnSection
            key={addOn.id}
            addOn={addOn}
            packageId={packageId}
            selected={selected.includes(addOn.id)}
            onToggle={() => toggle(addOn.id)}
            headingLevel={headingLevel === 1 ? 2 : 3}
          />
        ))}
      </ul>

      <div className="mx-auto mt-16 max-w-2xl border-t border-line pt-12 text-center">
        <SubHeading className="font-serif text-[2rem] leading-tight sm:text-[2.4rem]">Ready to book?</SubHeading>
        <p className="mx-auto mt-3 max-w-lg text-muted">Choose the extras you love and continue to create your Evermory booking request.</p>

        <div aria-live="polite" className="mx-auto mt-6 max-w-lg text-[1rem] text-ink">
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
