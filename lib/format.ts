// Formatting uses a fixed locale and timezone so server and browser render the
// same text (avoids hydration mismatches).

const EVENT_TIMEZONE = "Asia/Kuala_Lumpur";

const eventDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const timestamp = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: EVENT_TIMEZONE,
});

/** "Saturday, 24 October 2026" from "2026-10-24". */
export function formatEventDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? isoDate : eventDate.format(date);
}

/** "24 Oct 2026" from "2026-10-24". */
export function formatShortDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? isoDate : shortDate.format(date);
}

/** "24 Oct, 8:42 pm" from an ISO timestamp. */
export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : timestamp.format(date).replace(" at ", ", ");
}
