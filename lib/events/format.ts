import { formatEventDate } from "@/lib/format";
import type { FrameDetails } from "./frames";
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

/** What the photo frames print: the couple's names, and the date once it's set. */
export function frameDetails(event: Pick<WeddingEvent, "groomName" | "brideName" | "eventTitle" | "eventDate">): FrameDetails {
  return {
    groomName: event.groomName,
    brideName: event.brideName,
    eventTitle: event.eventTitle,
    dateLabel: event.eventDate ? formatEventDate(event.eventDate) : null,
  };
}

export const DEFAULT_WELCOME =
  "Thank you for celebrating with us. Please share your photos and wishes so we can relive this day together.";
