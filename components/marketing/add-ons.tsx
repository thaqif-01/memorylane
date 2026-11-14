"use client";

import { Check, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ADD_ONS, addOnPriceLabel, DELIVERY_NOTE, ENQUIRY_LABEL, type AddOn, type AddOnId } from "@/lib/add-ons";
import { PACKAGES } from "@/lib/pricing";

// "Make Your Memories Even More Special": the four add-ons as an editorial
// list, one row each, with a small line drawing, the details, the price for
// every package and an Add button. Selections carry into /order?addon=.

/** Small line drawings, drawn in the accent colour at the same weight. */
function AddOnMark({ id }: { id: AddOnId }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="size-12 text-rosewood">
      {id === "qr-cards" && (
        <g {...common}>
          <rect x="12" y="6" width="24" height="34" rx="1" />
          <rect x="17" y="13" width="14" height="14" />
          <path d="M20 16h3v3h-3zM25 21h3v3h-3zM20 22v2M26 16h2" />
          <path d="M17 33h14" />
          <path d="M8 42h32" opacity="0.5" />
        </g>
      )}
      {id === "custom-design" && (
        <g {...common}>
          <circle cx="18" cy="18" r="10" />
          <circle cx="14" cy="15" r="1.6" fill="currentColor" />
          <circle cx="20" cy="12.5" r="1.6" fill="currentColor" />
          <circle cx="23.5" cy="18" r="1.6" fill="currentColor" />
          <path d="M26 40 L38 14 L42 16 L30 42 Z" />
          <path d="M26 40 l1 4 l3 -2" />
        </g>
      )}
      {id === "audio-guestbook" && (
        <g {...common}>
          <path d="M10 18 C 10 10 38 10 38 18 L 34 22 C 31 20 17 20 14 22 Z" />
          <path d="M16 24 h16 l4 14 H 12 Z" />
          <circle cx="24" cy="31" r="3.5" />
          <path d="M40 8 q4 4 0 8M43 5 q6 7 0 14" opacity="0.6" />
        </g>
      )}
      {id === "invitation-rsvp" && (
        <g {...common}>
          <rect x="6" y="14" width="36" height="24" rx="1" />
          <path d="M6 15 L24 28 L42 15" />
          <path d="M30 6 l3 3 l6 -6" />
        </g>
      )}
    </svg>
  );
}

function PriceRows({ addOn }: { addOn: AddOn }) {
  return (
    <dl className="divide-y divide-line border-y border-line text-[0.95rem]">
      {PACKAGES.map((pkg) => {
        const label = addOnPriceLabel(addOn.id, pkg.id);
        return (
          <div key={pkg.id} className="flex items-baseline justify-between gap-4 py-2">
            <dt className="text-muted">{pkg.name}</dt>
            <dd className={`text-right ${label === "Included" ? "font-semibold text-burgundy" : label === ENQUIRY_LABEL ? "text-sm text-ink" : "font-semibold tabular-nums text-ink"}`}>
              {label === ENQUIRY_LABEL ? "On enquiry" : label}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/** "RM30 with Essential" style headline price. */
function headlinePrice(addOn: AddOn): string {
  if (addOn.price === null) return ENQUIRY_LABEL;
  const paid = PACKAGES.filter((p) => addOn.availability[p.id] === "optional").map((p) => p.name);
  return `RM${addOn.price} with ${paid.join(" or ")}`;
}

export function AddOnsSection({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  const [selected, setSelected] = useState<AddOnId[]>([]);
  const toggle = (id: AddOnId) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const orderHref = `/order${selected.length ? `?${selected.map((id) => `addon=${id}`).join("&")}` : ""}`;
  const Heading = headingLevel === 1 ? "h1" : "h2";

  return (
    <div id="add-ons" className="scroll-mt-24">
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
        <Heading className="font-serif text-[2.3rem] leading-[1.06] sm:text-[3.1rem]">Make Your Memories Even More Special</Heading>
        <p className="max-w-md text-lg leading-relaxed text-muted lg:justify-self-end">Add thoughtful details to create a more personal event experience.</p>
      </div>

      <ul className="mt-12 border-t border-burgundy/25">
        {ADD_ONS.map((addOn) => {
          const isSelected = selected.includes(addOn.id);
          return (
            <li
              key={addOn.id}
              id={`addon-${addOn.id}`}
              className="grid scroll-mt-24 items-start gap-6 border-b border-line py-9 md:grid-cols-[3.5rem_minmax(0,1fr)_15rem] md:gap-8 lg:grid-cols-[3.5rem_minmax(0,1fr)_17rem_9rem]"
            >
              <AddOnMark id={addOn.id} />
              <div>
                <h3 className="font-serif text-[1.7rem] leading-tight text-burgundy">{addOn.name}</h3>
                <p className="mt-1 text-sm font-semibold text-rosewood">{headlinePrice(addOn)}</p>
                <p className="mt-3 max-w-xl leading-relaxed text-ink">{addOn.description}</p>
                <ul className="mt-4 grid max-w-xl gap-x-6 gap-y-1.5 text-[0.93rem] text-muted sm:grid-cols-2">
                  {addOn.details.map((d) => (
                    <li key={d} className="grid grid-cols-[0.75rem_1fr] gap-2 leading-snug">
                      <span aria-hidden className="mt-[0.6em] h-px w-2.5 bg-champagne" />
                      {d}
                    </li>
                  ))}
                </ul>
                {addOn.id === "qr-cards" && <p className="mt-4 text-sm text-ink">{DELIVERY_NOTE}</p>}
                {addOn.price === null && <p className="mt-4 text-sm text-ink">Availability and pricing are confirmed by our team after you send your booking request.</p>}
              </div>
              <PriceRows addOn={addOn} />
              <div className="md:col-start-2 lg:col-start-auto">
                <button
                  type="button"
                  onClick={() => toggle(addOn.id)}
                  aria-pressed={isSelected}
                  className={`inline-flex h-11 w-full items-center justify-center gap-2 px-4 text-sm font-semibold transition-colors sm:w-auto sm:min-w-32 lg:w-full ${
                    isSelected ? "bg-burgundy text-ivory hover:bg-wine" : "border border-burgundy/40 text-burgundy hover:bg-petal"
                  }`}
                >
                  {isSelected ? <Check className="size-4" strokeWidth={2.25} aria-hidden /> : <Plus className="size-4" aria-hidden />}
                  {isSelected ? "Added" : "Add"}
                  <span className="sr-only"> {addOn.name}</span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" aria-live="polite">
        <p className="text-ink">
          {selected.length ? (
            <>
              <span className="font-semibold text-burgundy">Selected:</span> {selected.map((id) => ADD_ONS.find((a) => a.id === id)!.name).join(", ")}. You choose
              your package next.
            </>
          ) : (
            <span className="text-muted">Add the extras you want, then choose a package. Anything your package already includes is never charged twice.</span>
          )}
        </p>
        <Link href={orderHref} className="inline-flex h-12 shrink-0 items-center justify-center bg-burgundy px-6 font-semibold text-ivory hover:bg-wine">
          {selected.length ? "Continue to booking" : "Start a booking"}
        </Link>
      </div>
    </div>
  );
}
