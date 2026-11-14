"use client";

import { useEffect, useRef } from "react";
import { Monogram } from "@/components/brand/monogram";
import { ButtonLink } from "@/components/ui/button";
import { formatEventDate } from "@/lib/orders/schema";
import { DELIVERY_NOTE } from "@/lib/add-ons";
import { ENQUIRY_TOTAL_NOTE, rm } from "@/lib/pricing";

export interface OrderReceipt {
  reference: string;
  packageName: string;
  templateName: string;
  paletteName: string;
  /** Selected services priced by the team later. */
  enquiryItems: string[];
  /** Physical cards are involved, so a delivery fee may follow. */
  deliverySeparate: boolean;
  eventName: string;
  eventDate: string;
  total: number;
  email: string;
  acknowledgementSent: boolean;
}

/** Shown only after the server confirms the booking email was accepted. */
export function OrderConfirmation({ receipt }: { receipt: OrderReceipt }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    headingRef.current?.focus();
  }, []);

  const rows: [string, string][] = [
    ["Order reference", receipt.reference],
    ["Package", receipt.packageName],
    ["Template", `${receipt.templateName} · ${receipt.paletteName}`],
    ["Event", receipt.eventName],
    ["Event date", formatEventDate(receipt.eventDate)],
    ["Estimated fixed subtotal", rm(receipt.total)],
    ...(receipt.enquiryItems.length ? ([["On enquiry", receipt.enquiryItems.join(", ")]] as [string, string][]) : []),
  ];

  return (
    <div className="mx-auto max-w-2xl text-center">
      <Monogram className="mx-auto h-16 w-[4.8rem] text-burgundy" />
      <h1 ref={headingRef} tabIndex={-1} className="mt-6 font-serif text-[2.4rem] leading-[1.08] text-burgundy outline-none sm:text-[3.2rem]">
        Your event story <em className="italic text-rosewood">starts here.</em>
      </h1>
      <p className="mx-auto mt-4 max-w-lg text-lg leading-relaxed text-muted">
        Thank you for choosing Evermory. We&apos;ve received your booking request and our team will contact you shortly.
      </p>

      <dl className="mt-10 border-y border-line bg-cream text-left">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line/70 px-5 py-3.5 last:border-b-0 sm:px-7">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className={`font-semibold text-ink ${label === "Order reference" ? "font-sans tracking-wide text-burgundy" : ""}`}>{value}</dd>
          </div>
        ))}
      </dl>

      {receipt.enquiryItems.length > 0 && <p className="mt-4 text-sm leading-relaxed text-muted">{ENQUIRY_TOTAL_NOTE}</p>}
      {receipt.deliverySeparate && <p className="mt-2 text-sm leading-relaxed text-muted">{DELIVERY_NOTE}</p>}
      <p className="mt-6 text-sm leading-relaxed text-muted">
        {receipt.acknowledgementSent
          ? `A copy of your request is on its way to ${receipt.email}.`
          : `We couldn't send a copy to ${receipt.email}, but your request reached us. Please keep your order reference.`}
      </p>
      <p className="mx-auto mt-6 max-w-xl border border-champagne px-5 py-4 text-[0.95rem] leading-relaxed text-ink">
        This is a booking request, not a confirmed reservation or payment. Your booking will be confirmed after our team reviews the details and contacts
        you.
      </p>

      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href="/" size="lg">
          Back to Home
        </ButtonLink>
        <ButtonLink href="/demo" size="lg" variant="secondary">
          Explore the Demo
        </ButtonLink>
      </div>
    </div>
  );
}
