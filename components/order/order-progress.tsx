"use client";

import { Check } from "lucide-react";

export const ORDER_STEPS = ["Your Details", "Event Details", "Package & Style", "Add-ons", "Review & Submit"] as const;

/**
 * Five numbered steps joined by a hairline. Finished steps can be clicked to
 * go back; later steps cannot be skipped to.
 */
export function OrderProgress({ step, furthest, onSelect }: { step: number; furthest: number; onSelect: (step: number) => void }) {
  return (
    <nav aria-label="Booking steps">
      <p className="text-sm font-semibold text-rosewood sm:hidden">
        Step {step + 1} of {ORDER_STEPS.length}: <span className="text-ink">{ORDER_STEPS[step]}</span>
      </p>
      <ol className="mt-3 grid grid-cols-5 gap-1.5 sm:mt-0 sm:gap-0">
        {ORDER_STEPS.map((label, i) => {
          const done = i < step;
          const current = i === step;
          const reachable = i <= furthest && !current;
          const dot = (
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-full border font-sans text-sm font-semibold tabular-nums ${
                current ? "border-burgundy bg-burgundy text-ivory" : done ? "border-burgundy bg-cream text-burgundy" : "border-line bg-card text-muted"
              }`}
            >
              {done ? <Check className="size-4" strokeWidth={2.5} aria-hidden /> : i + 1}
            </span>
          );
          return (
            <li key={label} className="relative">
              {/* Phones: a thin bar per step. */}
              <span aria-hidden className={`block h-1 sm:hidden ${i <= step ? "bg-burgundy" : "bg-line"}`} />
              <span className="hidden items-center gap-3 sm:flex">
                {reachable ? (
                  <button
                    type="button"
                    onClick={() => onSelect(i)}
                    className="flex min-h-11 items-center gap-3 text-left text-sm font-semibold text-burgundy underline-offset-4 hover:underline"
                  >
                    {dot}
                    <span>
                      <span className="sr-only">Go back to step {i + 1}: </span>
                      {/* Tablets show only the current step's name, so five steps fit. */}
                      <span className="sr-only lg:not-sr-only">{label}</span>
                    </span>
                  </button>
                ) : (
                  <span className={`flex min-h-11 items-center gap-3 text-sm font-semibold ${current ? "text-ink" : "text-muted"}`} aria-current={current ? "step" : undefined}>
                    {dot}
                    <span className={current ? "whitespace-nowrap" : "sr-only lg:not-sr-only"}>{label}</span>
                  </span>
                )}
                {i < ORDER_STEPS.length - 1 && <span aria-hidden className={`mx-2 h-px flex-1 ${done ? "bg-burgundy" : "bg-line"}`} />}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
