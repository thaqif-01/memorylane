"use client";

import { AlertCircle } from "lucide-react";
import type { ReactNode } from "react";

// Form building blocks for the order form: one label style, one input style,
// inline errors tied to their field with aria-describedby.

export const inputClass =
  "block h-12 w-full rounded-[3px] border border-line bg-card px-4 text-base text-ink placeholder:text-muted/70 focus:border-rosewood focus:outline-none focus:ring-[3px] focus:ring-rosewood/45 aria-[invalid=true]:border-danger";

export const textareaClass = `${inputClass} h-auto min-h-28 py-3 leading-relaxed`;

export function errorId(name: string) {
  return `${name}-error`;
}

export function Field({
  name,
  label,
  required,
  hint,
  error,
  children,
}: {
  name: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="block text-[0.95rem] font-semibold text-ink">
        {label}
        {required ? (
          <span className="text-danger" aria-hidden>
            {" "}
            *
          </span>
        ) : (
          <span className="font-normal text-muted"> (optional)</span>
        )}
      </label>
      {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
      <div className="mt-2">{children}</div>
      <FieldError id={errorId(name)} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-sm font-medium text-danger">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {message}
    </p>
  );
}

/** Props that tie an input to its label and error. */
export function fieldProps(name: string, error?: string, required = true) {
  return {
    id: name,
    name,
    required,
    "aria-required": required || undefined,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId(name) : undefined,
  } as const;
}

/** A large radio option: title, optional detail and price on the right. */
export function ChoiceCard({
  name,
  value,
  checked,
  onChange,
  title,
  detail,
  aside,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  title: ReactNode;
  detail?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <label
      className={`relative flex cursor-pointer gap-3.5 border px-4 py-4 transition-colors sm:px-5 ${
        checked ? "border-burgundy bg-cream ring-1 ring-burgundy" : "border-line bg-card hover:border-rosewood/60"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="mt-1 size-[1.15rem] shrink-0 accent-burgundy"
      />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="font-semibold text-ink">{title}</span>
          {aside && <span className="font-sans font-semibold tabular-nums text-burgundy">{aside}</span>}
        </span>
        {detail && <span className="mt-1 block text-sm leading-snug text-muted">{detail}</span>}
        {children}
      </span>
    </label>
  );
}

/** A large checkbox option, for add-ons the customer can switch on or off. */
export function CheckCard({
  name,
  checked,
  onChange,
  title,
  detail,
  aside,
  highlight,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: ReactNode;
  detail?: ReactNode;
  aside?: ReactNode;
  /** Included free with the package: champagne border. */
  highlight?: boolean;
  children?: ReactNode;
}) {
  return (
    <label
      className={`relative flex cursor-pointer gap-3.5 border px-4 py-4 transition-colors sm:px-5 ${
        checked ? "border-burgundy bg-cream ring-1 ring-burgundy" : highlight ? "border-champagne bg-cream" : "border-line bg-card hover:border-rosewood/60"
      }`}
    >
      <input
        type="checkbox"
        id={name}
        name={name}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 size-[1.15rem] shrink-0 accent-burgundy"
      />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="font-semibold text-ink">{title}</span>
          {aside && <span className="font-sans text-sm font-semibold text-burgundy">{aside}</span>}
        </span>
        {detail && <span className="mt-1 block text-sm leading-snug text-muted">{detail}</span>}
        {children}
      </span>
    </label>
  );
}

/** Serif step heading with a short line under it. */
export function StepHeading({ title, intro }: { title: string; intro?: string }) {
  return (
    <div>
      {/* Focused when the step opens (see goTo in order-form.tsx), so it is announced. */}
      <h2 data-step-heading tabIndex={-1} className="font-serif text-[1.9rem] leading-tight text-burgundy outline-none sm:text-[2.2rem]">
        {title}
      </h2>
      {intro && <p className="mt-2 text-muted">{intro}</p>}
    </div>
  );
}
