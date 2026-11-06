// Types for real, database-backed events (the Supabase build). The original
// localStorage demo at /event/demo keeps its own types in lib/types.ts.

export type EventThemeId = "baby-blue-floral";

/** An event as guests and organisers see it. Mirrors public.events. */
export interface WeddingEvent {
  id: string;
  slug: string;
  groomName: string;
  brideName: string;
  eventTitle: string;
  /** ISO date (YYYY-MM-DD), or null until the couple confirms it. */
  eventDate: string | null;
  venue: string | null;
  welcomeMessage: string | null;
  /** Storage path of the cover image, if one has been uploaded. */
  coverImagePath: string | null;
  /** Short-lived signed URL for the cover image. */
  coverImageUrl: string | null;
  theme: EventThemeId;
  isActive: boolean;
  uploadsEnabled: boolean;
}

/** One photo in the shared album. URLs are signed and expire after an hour. */
export interface GuestMemory {
  id: string;
  submissionId: string;
  guestName: string;
  caption: string | null;
  createdAt: string;
  width: number | null;
  height: number | null;
  thumbUrl: string;
  fullUrl: string;
}

/** What the organiser dashboard needs on top of the guest view. */
export interface AdminMemory extends GuestMemory {
  imagePath: string;
  sizeBytes: number | null;
}

export interface MemoriesPage {
  memories: GuestMemory[];
  /** Pass back as ?before= to load older memories; null when there are none. */
  nextCursor: string | null;
}

/** Returned by POST /api/events/[slug]/uploads: one signed upload slot per photo. */
export interface UploadSlot {
  memoryId: string;
  full: { path: string; signedUrl: string };
  thumb: { path: string; signedUrl: string };
}

export interface UploadSlotsResponse {
  submissionId: string;
  slots: UploadSlot[];
}

export interface SubmitMemoriesRequest {
  submissionId: string;
  guestName: string;
  caption: string;
  photos: { memoryId: string; width: number; height: number }[];
}
