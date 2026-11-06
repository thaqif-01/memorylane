// Limits shared by the guest form (for friendly messages) and the server (for
// enforcement). The database repeats the length limits as CHECK constraints.

export const GUEST_NAME_MAX = 80;
export const CAPTION_MAX = 500;
export const MAX_PHOTOS_PER_SUBMISSION = 10;

export const EVENT_NAME_MAX = 80;
export const EVENT_TITLE_MAX = 120;
export const VENUE_MAX = 200;
export const WELCOME_MAX = 600;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

export function isValidSlug(value: string): boolean {
  return value.length >= 3 && value.length <= 60 && SLUG.test(value);
}

/** Storage layout. Paths are always derived on the server from ids, never taken from the client. */
export const storagePaths = {
  memoryFull: (eventId: string, memoryId: string) => `events/${eventId}/memories/${memoryId}/full.jpg`,
  memoryThumb: (eventId: string, memoryId: string) => `events/${eventId}/memories/${memoryId}/thumb.jpg`,
  coverPrefix: (eventId: string) => `events/${eventId}/cover/`,
};

/** Collapses whitespace and strips control characters from free text. */
export function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}
