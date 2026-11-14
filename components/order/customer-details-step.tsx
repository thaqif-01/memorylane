"use client";

import { Mail, MessageCircle } from "lucide-react";
import type { OrderDetails, OrderErrors } from "@/lib/orders/schema";
import { MAX_LENGTH } from "@/lib/orders/schema";
import { ChoiceCard, errorId, Field, FieldError, fieldProps, inputClass, StepHeading } from "./fields";

export interface StepProps {
  details: OrderDetails;
  errors: OrderErrors;
  update: (patch: Partial<OrderDetails>) => void;
}

export function CustomerDetailsStep({ details, errors, update }: StepProps) {
  return (
    <div className="space-y-7">
      <StepHeading title="Your details" intro="So we can reply about your booking." />

      <Field name="fullName" label="Full name" required error={errors.fullName}>
        <input
          {...fieldProps("fullName", errors.fullName)}
          type="text"
          autoComplete="name"
          maxLength={MAX_LENGTH.fullName}
          value={details.fullName}
          onChange={(e) => update({ fullName: e.target.value })}
          className={inputClass}
        />
      </Field>

      <Field name="email" label="Email address" required error={errors.email}>
        <input
          {...fieldProps("email", errors.email)}
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={MAX_LENGTH.email}
          placeholder="name@example.com"
          value={details.email}
          onChange={(e) => update({ email: e.target.value })}
          className={inputClass}
        />
      </Field>

      <Field name="phoneNumber" label="WhatsApp number" required hint="Malaysian numbers start with +60. Change the code for other countries." error={errors.phoneNumber}>
        <div className="flex gap-2">
          <label htmlFor="phoneCountry" className="sr-only">
            Country code
          </label>
          <input
            id="phoneCountry"
            name="phoneCountry"
            type="text"
            inputMode="tel"
            autoComplete="tel-country-code"
            maxLength={5}
            value={details.phoneCountry}
            onChange={(e) => update({ phoneCountry: e.target.value })}
            className={`${inputClass.replace("w-full", "w-[5.5rem]")} shrink-0 text-center font-semibold`}
          />
          <input
            {...fieldProps("phoneNumber", errors.phoneNumber)}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            maxLength={20}
            placeholder="12-345 6789"
            value={details.phoneNumber}
            onChange={(e) => update({ phoneNumber: e.target.value })}
            className={`${inputClass} min-w-0`}
          />
        </div>
      </Field>

      <fieldset aria-describedby={errors.contactMethod ? errorId("contactMethod") : undefined}>
        <legend className="text-[0.95rem] font-semibold text-ink">
          Preferred contact method
          <span className="text-danger" aria-hidden>
            {" "}
            *
          </span>
        </legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <ChoiceCard
            name="contactMethod"
            value="whatsapp"
            checked={details.contactMethod === "whatsapp"}
            onChange={() => update({ contactMethod: "whatsapp" })}
            title={
              <span className="inline-flex items-center gap-2">
                <MessageCircle className="size-4 text-rosewood" aria-hidden /> WhatsApp
              </span>
            }
          />
          <ChoiceCard
            name="contactMethod"
            value="email"
            checked={details.contactMethod === "email"}
            onChange={() => update({ contactMethod: "email" })}
            title={
              <span className="inline-flex items-center gap-2">
                <Mail className="size-4 text-rosewood" aria-hidden /> Email
              </span>
            }
          />
        </div>
        <FieldError id={errorId("contactMethod")} message={errors.contactMethod} />
      </fieldset>
    </div>
  );
}
