"use client";

import { ChevronDown } from "lucide-react";
import { EVENT_TYPES, MAX_LENGTH } from "@/lib/orders/schema";
import type { StepProps } from "./customer-details-step";
import { Field, fieldProps, inputClass, StepHeading, textareaClass } from "./fields";

export function EventDetailsStep({ details, errors, update, today }: StepProps & { today: string }) {
  return (
    <div className="space-y-7">
      <StepHeading title="Event details" intro="Tell us about the celebration." />

      <Field name="eventType" label="Event type" required error={errors.eventType}>
        <div className="relative">
          <select
            {...fieldProps("eventType", errors.eventType)}
            value={details.eventType}
            onChange={(e) => update({ eventType: e.target.value })}
            className={`${inputClass} appearance-none pr-11`}
          >
            <option value="" disabled>
              Choose an event type
            </option>
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-rosewood" aria-hidden />
        </div>
      </Field>

      <Field name="eventName" label="Event name or title" required error={errors.eventName}>
        <input
          {...fieldProps("eventName", errors.eventName)}
          type="text"
          maxLength={MAX_LENGTH.eventName}
          placeholder="e.g. Aisyah & Daniel's Wedding"
          value={details.eventName}
          onChange={(e) => update({ eventName: e.target.value })}
          className={inputClass}
        />
      </Field>

      <div className="grid gap-7 sm:grid-cols-2">
        <Field name="eventDate" label="Event date" required error={errors.eventDate}>
          <input
            {...fieldProps("eventDate", errors.eventDate)}
            type="date"
            min={today}
            value={details.eventDate}
            onChange={(e) => update({ eventDate: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field name="guestCount" label="Estimated guests" required error={errors.guestCount}>
          <input
            {...fieldProps("guestCount", errors.guestCount)}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            placeholder="e.g. 300"
            value={details.guestCount}
            onChange={(e) => update({ guestCount: e.target.value })}
            className={inputClass}
          />
        </Field>
      </div>

      <Field name="venue" label="Venue or location" required error={errors.venue}>
        <input
          {...fieldProps("venue", errors.venue)}
          type="text"
          autoComplete="off"
          maxLength={MAX_LENGTH.venue}
          placeholder="e.g. Laman Seri Garden Hall, Kuala Lumpur"
          value={details.venue}
          onChange={(e) => update({ venue: e.target.value })}
          className={inputClass}
        />
      </Field>

      <Field name="notes" label="Anything else we should know?" error={errors.notes}>
        <textarea
          {...fieldProps("notes", errors.notes, false)}
          rows={3}
          maxLength={MAX_LENGTH.notes}
          value={details.notes}
          onChange={(e) => update({ notes: e.target.value })}
          className={textareaClass}
        />
      </Field>
    </div>
  );
}
