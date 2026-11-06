import { formatEventDate } from "@/lib/format";
import type { WeddingEvent } from "./types";

/** "Alt Thaqif & Nuren Aina" */
export function coupleNames(event: Pick<WeddingEvent, "groomName" | "brideName">): string {
  return `${event.groomName} & ${event.brideName}`;
}

/** The date line on the invitation, with a gentle placeholder until it is set. */
export function eventDateLabel(event: Pick<WeddingEvent, "eventDate">): string {
  return event.eventDate ? formatEventDate(event.eventDate) : "Date to be announced";
}

export function venueLabel(event: Pick<WeddingEvent, "venue">): string {
  return event.venue?.trim() || "Venue to be announced";
}

export const DEFAULT_WELCOME =
  "Thank you for celebrating with us. Please share your photos and wishes so we can relive this day together.";
