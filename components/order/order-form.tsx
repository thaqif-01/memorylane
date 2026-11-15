"use client";

import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PaletteSwatches } from "@/components/event/palette-picker";
import { Button } from "@/components/ui/button";
import { availabilityFor } from "@/lib/add-ons";
import { getEventTemplate, getPalette, type TemplateId } from "@/lib/event-design";
import { prepareReferenceImage } from "@/lib/orders/reference-images";
import {
  addOnChoices,
  appendDetails,
  FORM_KEYS,
  normalizeOrder,
  REFERENCE_IMAGES,
  referenceFileError,
  STEP_FIELDS,
  todayInMalaysia,
  validateAddOns,
  validateAgreement,
  validateCustomer,
  validateEvent,
  validateOrder,
  validatePackageStyle,
  type OrderDetails,
  type OrderErrors,
  type OrderField,
} from "@/lib/orders/schema";
import { calculateTotal, getPackage, PACKAGES, rm } from "@/lib/pricing";
import { SITE } from "@/lib/site-config";
import { AddOnsStep, type ReferenceImage } from "./add-ons-step";
import { CustomerDetailsStep } from "./customer-details-step";
import { EventDetailsStep } from "./event-details-step";
import { OrderConfirmation, type OrderReceipt } from "./order-confirmation";
import { OrderProgress, ORDER_STEPS } from "./order-progress";
import { OrderReviewStep } from "./order-review-step";
import { PackageStyleStep } from "./package-style-step";
import { PriceSummary } from "./price-summary";

/**
 * Reads the links into /order: ?package= from the pricing cards,
 * ?template= and ?palette= from "Choose This Template", and ?addon= (or the
 * older ?design=custom) from the add-on pages.
 */
function initialDetails(params: URLSearchParams): OrderDetails {
  const pkg = getPackage(params.get("package")) ?? PACKAGES.find((p) => p.recommended)!;
  const template = getEventTemplate(params.get("template"));
  const palette = template ? (getPalette(template.id, params.get("palette")) ?? template.palettes[0]) : null;
  const addOns = params.getAll("addon");
  const free = (id: "custom-design" | "invitation-rsvp") => availabilityFor(id, pkg.id) === "included";
  return {
    fullName: "",
    email: "",
    phoneCountry: "+60",
    phoneNumber: "",
    contactMethod: "",
    eventType: "",
    eventName: "",
    eventDate: "",
    venue: "",
    guestCount: "",
    notes: "",
    packageId: pkg.id,
    templateId: (template?.id ?? "") as TemplateId | "",
    paletteId: palette?.id ?? "",
    // Signature's free services start switched on; paid ones only when asked for.
    customDesign: free("custom-design") || addOns.includes("custom-design") || params.get("design") === "custom",
    designDescription: "",
    designColors: "",
    designDecor: "",
    designNotes: "",
    // Kept even when the package includes cards (then it is ignored), so
    // switching to Essential later remembers the choice.
    qrCards: addOns.includes("qr-cards"),
    audioGuestbook: addOns.includes("audio-guestbook"),
    invitationRsvp: free("invitation-rsvp") || addOns.includes("invitation-rsvp"),
    rsvpNotes: "",
    agreed: false,
  };
}

/** Smooth scrolling, unless the visitor has asked their device to reduce motion. */
function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

function firstStepWithError(errors: OrderErrors): number {
  return STEP_FIELDS.findIndex((fields) => fields.some((f) => errors[f]));
}

/** The five-step booking request. Everything stays in memory until it is sent. */
export function OrderForm() {
  const params = useSearchParams();
  const [details, setDetails] = useState<OrderDetails>(() => initialDetails(params));
  const [references, setReferences] = useState<ReferenceImage[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [errors, setErrors] = useState<OrderErrors>({});
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [today] = useState(todayInMalaysia);
  const [startedAt] = useState(() => Date.now());
  const [announcement, setAnnouncement] = useState("");
  const topRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const referencesRef = useRef(references);
  const headingFocusPending = useRef(false);

  // Release image previews when leaving the page.
  useEffect(() => {
    referencesRef.current = references;
  }, [references]);
  useEffect(() => () => referencesRef.current.forEach((r) => URL.revokeObjectURL(r.url)), []);

  const update = (patch: Partial<OrderDetails>) => {
    setDetails((d) => ({ ...d, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      for (const key of Object.keys(patch) as OrderField[]) delete next[key];
      if ("templateId" in patch) delete next.paletteId;
      if ("customDesign" in patch) {
        delete next.designDescription;
        delete next.references;
      }
      return next;
    });
  };

  /**
   * Moves to a step. By default keyboard focus goes to the new step's heading,
   * so screen readers announce it and Tab continues from there; when errors
   * send the customer back, focus goes to the first problem field instead.
   */
  const goTo = (target: number, { focusHeading = true } = {}) => {
    headingFocusPending.current = focusHeading;
    setStep(target);
    setFurthest((f) => Math.max(f, target));
    setSubmitError(null);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "start" }));
  };

  // After a step change has rendered, focus its heading (see goTo).
  useEffect(() => {
    if (!headingFocusPending.current) return;
    headingFocusPending.current = false;
    formRef.current?.querySelector<HTMLElement>("[data-step-heading]")?.focus({ preventScroll: true });
  }, [step]);

  /** Tells screen readers how many fields need attention, then focuses the first one. */
  const focusFirstError = (found: OrderErrors) => {
    const fields = STEP_FIELDS.flat().filter((f) => found[f]);
    const first = fields.length ? found[fields[0]] : "";
    const count = fields.length;
    // Cleared first so the same message is announced again on a repeat attempt.
    setAnnouncement("");
    requestAnimationFrame(() => {
      setAnnouncement(`${count} ${count === 1 ? "field needs" : "fields need"} attention. ${first ?? ""}`.trim());
      for (const field of fields) {
        const el = formRef.current?.querySelector<HTMLElement>(`#${field}, [name="${field}"]`);
        if (el) {
          el.focus({ preventScroll: true });
          el.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
          return;
        }
      }
    });
  };

  const attachedCount = details.customDesign ? references.length : 0;

  const validateStep = (index: number): OrderErrors => {
    if (index === 0) return validateCustomer(details);
    if (index === 1) return validateEvent(details, today);
    if (index === 2) return validatePackageStyle(details);
    if (index === 3) return validateAddOns(details, attachedCount);
    return validateAgreement(details);
  };

  const next = () => {
    const found = validateStep(step);
    if (Object.keys(found).length) {
      setErrors((e) => ({ ...e, ...found }));
      focusFirstError(found);
      return;
    }
    goTo(step + 1);
  };

  const addReferences = async (files: File[]) => {
    const room = REFERENCE_IMAGES.maxFiles - references.length;
    const problems: string[] = [];
    if (files.length > room) problems.push(`You can add ${room} more image${room === 1 ? "" : "s"} (3 at most).`);
    const accepted: File[] = [];
    for (const file of files.slice(0, Math.max(0, room))) {
      const problem = referenceFileError(file);
      if (problem) problems.push(problem);
      else accepted.push(file);
    }
    setPreparing(true);
    const prepared: ReferenceImage[] = [];
    for (const file of accepted) {
      try {
        const ready = await prepareReferenceImage(file);
        prepared.push({ id: crypto.randomUUID(), file: ready, url: URL.createObjectURL(ready) });
      } catch {
        problems.push(`We couldn't read “${file.name}”. Please try a different image.`);
      }
    }
    setPreparing(false);
    setReferences((r) => [...r, ...prepared]);
    setErrors((e) => {
      const nextErrors = { ...e };
      if (problems.length) nextErrors.references = problems.join(" ");
      else delete nextErrors.references;
      return nextErrors;
    });
  };

  const removeReference = (id: string) => {
    setReferences((r) => {
      const gone = r.find((x) => x.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return r.filter((x) => x.id !== id);
    });
    setErrors((e) => {
      const nextErrors = { ...e };
      delete nextErrors.references;
      return nextErrors;
    });
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < ORDER_STEPS.length - 1) return next();
    if (submitting) return;

    const order = normalizeOrder(details);
    const attached = order.customDesign ? references : [];
    const found = validateOrder(order, attached.length, today);
    if (Object.keys(found).length) {
      setErrors(found);
      const target = firstStepWithError(found);
      if (target !== step) goTo(target, { focusHeading: false });
      focusFirstError(found);
      return;
    }

    const body = new FormData();
    appendDetails(body, order);
    for (const ref of attached) body.append(FORM_KEYS.references, ref.file, ref.file.name);
    body.append(FORM_KEYS.startedAt, String(startedAt));
    const honeypot = formRef.current?.querySelector<HTMLInputElement>(`[name="${FORM_KEYS.honeypot}"]`);
    body.append(FORM_KEYS.honeypot, honeypot?.value ?? "");

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/orders", { method: "POST", body });
      const data = (await res.json().catch(() => null)) as (OrderReceipt & { error?: string; fieldErrors?: OrderErrors }) | null;
      if (res.ok && data?.reference) {
        setReceipt(data);
        return;
      }
      if (data?.fieldErrors && Object.keys(data.fieldErrors).length) {
        setErrors(data.fieldErrors);
        const target = firstStepWithError(data.fieldErrors);
        if (target >= 0 && target !== step) goTo(target, { focusHeading: false });
        focusFirstError(data.fieldErrors);
      }
      setSubmitError(data?.error ?? "We couldn't send your booking request. Please try again.");
    } catch {
      setSubmitError("We couldn't reach Evermory. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) return <OrderConfirmation receipt={receipt} />;

  const pkg = getPackage(details.packageId) ?? PACKAGES[1];
  const price = calculateTotal(pkg, addOnChoices(details));
  const last = step === ORDER_STEPS.length - 1;

  return (
    <div ref={topRef} className="scroll-mt-24">
      <p className="text-[0.75rem] font-semibold uppercase tracking-[0.28em] text-rosewood">Booking request</p>
      <h1 className="mt-3 font-serif text-[2.3rem] leading-[1.08] text-burgundy sm:text-[3rem]">
        Book your <em className="italic text-rosewood">Evermory</em> guestbook
      </h1>

      <div className="mt-8">
        <OrderProgress step={step} furthest={furthest} onSelect={goTo} />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <form ref={formRef} onSubmit={submit} noValidate aria-label={ORDER_STEPS[step]} className="min-w-0">
          {/* Read out by screen readers when a step has problems; invisible on screen. */}
          <p aria-live="assertive" className="sr-only">
            {announcement}
          </p>

          {/* Spam trap: hidden from people, filled in by bots. */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor={FORM_KEYS.honeypot}>Leave this field empty</label>
            <input id={FORM_KEYS.honeypot} name={FORM_KEYS.honeypot} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>

          {step === 0 && <CustomerDetailsStep details={details} errors={errors} update={update} />}
          {step === 1 && <EventDetailsStep details={details} errors={errors} update={update} today={today} />}
          {step === 2 && <PackageStyleStep details={details} errors={errors} update={update} />}
          {step === 3 && (
            <AddOnsStep
              details={details}
              errors={errors}
              update={update}
              references={references}
              preparing={preparing}
              onAddReferences={addReferences}
              onRemoveReference={removeReference}
            />
          )}
          {step === 4 && <OrderReviewStep details={details} errors={errors} referenceCount={attachedCount} onEdit={goTo} onAgree={(agreed) => update({ agreed })} />}

          {submitError && (
            <div role="alert" className="mt-8 flex items-start gap-3 border border-danger/40 bg-[#fbeceb] px-4 py-4 text-ink">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden />
              <div>
                <p className="font-semibold text-danger">Your request wasn&apos;t sent.</p>
                <p className="mt-1 leading-relaxed">{submitError}</p>
                <p className="mt-1 text-sm text-muted">Your details are still here, so you can try again.</p>
              </div>
            </div>
          )}

          <div className="mt-10 border-t border-line pt-4 lg:hidden">
            <p className="flex items-baseline justify-between gap-4">
              <span className="text-sm text-muted">
                {pkg.name}
                {price.fixed.map((f) => ` + ${f.name}`).join("")}
              </span>
              <span className="font-sans text-lg font-semibold tabular-nums text-burgundy">{rm(price.total)}</span>
            </p>
            {price.enquiry.length > 0 && <p className="mt-1 text-sm text-muted">Plus on enquiry: {price.enquiry.map((e) => e.name).join(", ")}</p>}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between lg:mt-10 lg:border-t lg:border-line lg:pt-8">
            {step > 0 ? (
              <Button variant="secondary" size="lg" onClick={() => goTo(step - 1)} disabled={submitting}>
                <ArrowLeft className="size-4" aria-hidden /> Back
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" size="lg" disabled={submitting || preparing} className="sm:min-w-56">
              {last ? (
                submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden /> Sending…
                  </>
                ) : (
                  <>
                    <Send className="size-4" aria-hidden /> Send Booking Request
                  </>
                )
              ) : (
                <>
                  Continue <ArrowRight className="size-4" aria-hidden />
                </>
              )}
            </Button>
          </div>
        </form>

        <OrderSummary details={details} />
      </div>
    </div>
  );
}

/** Desktop side panel: the selection and running total. */
function OrderSummary({ details }: { details: OrderDetails }) {
  const pkg = getPackage(details.packageId) ?? PACKAGES[1];
  const template = getEventTemplate(details.templateId);
  const palette = getPalette(details.templateId, details.paletteId);
  return (
    <aside aria-label="Order summary" className="hidden lg:block">
      <div className="sticky top-28 border border-line bg-cream px-6 py-7">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-rosewood">Your selection</p>
        <p className="mt-2 font-serif text-[1.7rem] leading-tight text-burgundy">{pkg.name}</p>
        <p className="text-sm text-muted">
          {pkg.media.allowance} · {pkg.accessDays}-day access
        </p>
        <p className="mt-3 text-sm text-ink">
          {template && palette ? (
            <span className="flex flex-wrap items-center gap-2">
              {template.name} · {palette.name} <PaletteSwatches palette={palette} size="sm" />
            </span>
          ) : (
            <span className="text-muted">Template not chosen yet</span>
          )}
        </p>
        <div className="mt-5 border-t border-line pt-4">
          <PriceSummary details={details} />
        </div>
        <p className="mt-5 text-sm leading-relaxed text-muted">No payment now. We&apos;ll review your request and contact you to confirm.</p>
        <p className="mt-4 text-sm text-muted">
          Questions?{" "}
          <a href={`mailto:${SITE.contact.email}`} className="font-semibold text-burgundy underline underline-offset-4">
            {SITE.contact.email}
          </a>
        </p>
      </div>
    </aside>
  );
}
