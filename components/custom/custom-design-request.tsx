"use client";

import { AlertCircle, CheckCircle2, ImagePlus, Info, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Button, buttonClasses } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  DESIGN_IDEAS,
  EVENT_TYPES,
  REFERENCE_ACCEPT,
  submitCustomDesignRequest,
  validateCustomDesignRequest,
  type CustomDesignErrors,
  type CustomDesignRequest,
} from "@/lib/custom-design";
import { SIGNATURE } from "@/lib/pricing";

const EMPTY: CustomDesignRequest = {
  name: "",
  email: "",
  phone: "",
  eventType: "",
  eventDate: "",
  palette: "",
  concept: "",
  notes: "",
  reference: null,
};

const FIELD_ORDER: (keyof CustomDesignRequest)[] = ["name", "email", "phone", "eventType", "eventDate", "concept", "reference"];

/** The "Request Custom Design" button plus its request form in a modal. */
export function CustomDesignButton({ className = "", variant = "primary" }: { className?: string; variant?: "primary" | "light" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} className={className} onClick={() => setOpen(true)}>
        <Sparkles className="size-4" aria-hidden /> Request Custom Design
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Request a custom design" size="lg">
        <CustomDesignForm onDone={() => setOpen(false)} />
      </Modal>
    </>
  );
}

function SignatureNotice({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="border border-champagne bg-cream p-4 sm:p-5">
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-rosewood">Signature exclusive</p>
      <p className="mt-1.5 leading-relaxed text-ink">
        The free custom template is included only in the <strong className="text-burgundy">Signature package (RM{SIGNATURE.price})</strong>.
        Essential and Memories use the three ready-made templates.
      </p>
      <Link
        href="/#pricing"
        onClick={onNavigate}
        className="mt-2 inline-flex min-h-11 items-center font-semibold text-burgundy underline underline-offset-4"
      >
        View the Signature package
      </Link>
    </div>
  );
}

export function CustomDesignForm({ onDone }: { onDone: () => void }) {
  const [values, setValues] = useState<CustomDesignRequest>(EMPTY);
  const [errors, setErrors] = useState<CustomDesignErrors>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"demo" | "sent" | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;

  // Local preview URL for the chosen reference image, released when replaced.
  const preview = useMemo(() => (values.reference ? URL.createObjectURL(values.reference) : null), [values.reference]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  function set<K extends keyof CustomDesignRequest>(key: K, value: CustomDesignRequest[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function addIdea(idea: string) {
    const current = values.concept.trim();
    set("concept", current ? `${current}${/[.,;]$/.test(current) ? "" : ","} ${idea.toLowerCase()}` : idea);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setFailure(null);
    const found = validateCustomDesignRequest(values);
    setErrors(found);
    const first = FIELD_ORDER.find((k) => found[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(first))}`)?.focus();
      return;
    }
    setBusy(true);
    const res = await submitCustomDesignRequest(values);
    setBusy(false);
    if (res.status === "error") setFailure(res.message);
    else setResult(res.status);
  }

  if (result) {
    return (
      <div className="p-5 sm:p-7">
        <CheckCircle2 className="size-8 text-success" aria-hidden />
        <h3 className="mt-3 font-serif text-2xl">
          {result === "sent" ? "Request sent" : "Your request is ready"}
        </h3>
        {result === "demo" ? (
          <div role="status" className="mt-4 border border-champagne bg-cream p-4 text-ink">
            <p className="font-semibold text-burgundy">Demo only: nothing was sent.</p>
            <p className="mt-1 leading-relaxed">
              Custom design requests aren&apos;t connected to Evermory yet, so your details and image stayed in this
              browser. Request submission will be connected later.
            </p>
          </div>
        ) : (
          <p className="mt-3 leading-relaxed text-ink">Thank you, {values.name.split(" ")[0]}. The Evermory team will reply by email.</p>
        )}
        <dl className="mt-5 grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-[9rem_1fr]">
          {[
            ["Name", values.name],
            ["Email", values.email],
            ["Phone", values.phone],
            ["Event", `${values.eventType}, ${values.eventDate}`],
            ["Colours", values.palette || "Not specified"],
            ["Reference image", values.reference?.name ?? "None"],
          ].map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-muted">{k}</dt>
              <dd className="break-words text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/#pricing" onClick={onDone} className={buttonClasses({})}>
            View the Signature package
          </Link>
          <Button variant="secondary" onClick={onDone}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  const input = (invalid: boolean) =>
    `mt-1.5 block w-full rounded-[3px] border bg-card px-3.5 py-3 text-base text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-burgundy/25 ${
      invalid ? "border-danger" : "border-line focus:border-burgundy"
    }`;

  return (
    <form ref={formRef} onSubmit={submit} noValidate>
      <div className="space-y-6 p-5 sm:p-7">
        <p className="leading-relaxed text-ink">
          Our design team will review your inspiration and work with you to create a personalised event guestbook theme.
          The design covers your guest invitation page, upload page and gallery, and is finalised after review and
          agreement with the Evermory team.
        </p>
        <SignatureNotice onNavigate={onDone} />

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={id("name")} label="Your name" required error={errors.name}>
            <input id={id("name")} autoComplete="name" value={values.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? `${id("name")}-err` : undefined} className={input(!!errors.name)} />
          </Field>
          <Field id={id("email")} label="Email address" required error={errors.email}>
            <input id={id("email")} type="email" autoComplete="email" inputMode="email" value={values.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id("email")}-err` : undefined} className={input(!!errors.email)} />
          </Field>
          <Field id={id("phone")} label="Phone number" required error={errors.phone}>
            <input id={id("phone")} type="tel" autoComplete="tel" inputMode="tel" placeholder="e.g. 012-345 6789" value={values.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${id("phone")}-err` : undefined} className={input(!!errors.phone)} />
          </Field>
          <Field id={id("eventType")} label="Event type" required error={errors.eventType}>
            <select id={id("eventType")} value={values.eventType} onChange={(e) => set("eventType", e.target.value)} aria-invalid={!!errors.eventType} aria-describedby={errors.eventType ? `${id("eventType")}-err` : undefined} className={input(!!errors.eventType)}>
              <option value="">Choose one</option>
              {EVENT_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field id={id("eventDate")} label="Event date" required error={errors.eventDate}>
            <input id={id("eventDate")} type="date" value={values.eventDate} onChange={(e) => set("eventDate", e.target.value)} aria-invalid={!!errors.eventDate} aria-describedby={errors.eventDate ? `${id("eventDate")}-err` : undefined} className={input(!!errors.eventDate)} />
          </Field>
        </div>

        <Field id={id("palette")} label="Preferred colour palette" hint="For example: dusty rose, ivory and gold.">
          <input id={id("palette")} value={values.palette} onChange={(e) => set("palette", e.target.value)} aria-describedby={`${id("palette")}-hint`} className={input(false)} />
        </Field>

        <Field id={id("concept")} label="Design concept or description" required error={errors.concept} hint="Your theme, mood, flowers, typography or branding. Tap an idea to add it.">
          <div className="mt-2 flex flex-wrap gap-2">
            {DESIGN_IDEAS.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => addIdea(idea)}
                className="inline-flex min-h-9 items-center rounded-full border border-champagne bg-cream px-3 text-sm text-burgundy hover:border-burgundy/50"
              >
                + {idea}
              </button>
            ))}
          </div>
          <textarea
            id={id("concept")}
            rows={4}
            value={values.concept}
            onChange={(e) => set("concept", e.target.value)}
            aria-invalid={!!errors.concept}
            aria-describedby={`${id("concept")}-hint${errors.concept ? ` ${id("concept")}-err` : ""}`}
            placeholder="e.g. A traditional Malay wedding in emerald and gold, with songket-inspired patterns."
            className={input(!!errors.concept)}
          />
        </Field>

        <Field id={id("reference")} label="Inspiration or reference image" hint="JPG, PNG, WebP or HEIC, up to 10 MB." error={errors.reference}>
          <input
            ref={fileRef}
            id={id("reference")}
            type="file"
            accept={REFERENCE_ACCEPT}
            className="sr-only"
            aria-describedby={`${id("reference")}-hint${errors.reference ? ` ${id("reference")}-err` : ""}`}
            onChange={(e) => set("reference", e.target.files?.[0] ?? null)}
          />
          {values.reference && preview ? (
            <div className="mt-2 flex items-center gap-4 border border-line bg-card p-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a chosen file */}
              <img src={preview} alt="Your reference image" className="size-20 shrink-0 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{values.reference.name}</p>
                <p className="text-sm text-muted">{(values.reference.size / 1024 / 1024).toFixed(1)} MB</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  set("reference", null);
                  if (fileRef.current) fileRef.current.value = "";
                }}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-burgundy/5 hover:text-burgundy"
                aria-label="Remove reference image"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          ) : (
            <label
              htmlFor={id("reference")}
              className={`mt-2 flex min-h-24 flex-col items-center justify-center gap-1.5 border-2 border-dashed px-4 py-5 text-center ${
                errors.reference ? "border-danger" : "border-champagne"
              } bg-cream hover:border-burgundy/40`}
            >
              <ImagePlus className="size-6 text-rosewood" aria-hidden />
              <span className="font-semibold text-burgundy">Choose an image</span>
            </label>
          )}
        </Field>

        <Field id={id("notes")} label="Additional notes" hint="Anything else we should know.">
          <textarea id={id("notes")} rows={3} value={values.notes} onChange={(e) => set("notes", e.target.value)} aria-describedby={`${id("notes")}-hint`} className={input(false)} />
        </Field>

        <p className="flex items-start gap-2 text-sm leading-relaxed text-muted">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          Demo: request submission isn&apos;t connected yet, so nothing will be sent. You&apos;ll see a confirmation of what
          would be submitted.
        </p>
        {failure && (
          <p role="alert" className="flex items-center gap-2 text-danger">
            <AlertCircle className="size-4" aria-hidden /> {failure}
          </p>
        )}
      </div>
      <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-line bg-ivory px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? "Preparing…" : "Submit request"}
        </Button>
      </div>
    </form>
  );
}

function Field({ id, label, required, hint, error, children }: { id: string; label: string; required?: boolean; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="font-semibold text-ink">
        {label}
        {required ? <span className="text-rosewood"> *</span> : <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-sm text-muted">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 flex items-center gap-1.5 text-sm text-danger">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden /> {error}
        </p>
      )}
    </div>
  );
}
