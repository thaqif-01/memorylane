// Shared domain types. These mirror the shape a future Supabase schema could use
// (events, memories, settings) so the swap to a real backend stays mechanical.

import type { TemplateId } from "./event-design";

export type EventCategory = "wedding" | "annual-dinner" | "birthday" | "special-event";

export type MemoryMoment = "ceremony" | "reception" | "portraits" | "candid" | "details";

export interface ImageAsset {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface EventDetails {
  id: string;
  slug: string;
  name: string;
  hosts: string;
  /** Event type: only changes the wording above the headline. */
  category: EventCategory;
  /** Look of the invitation, upload page and gallery (lib/event-design.ts). */
  templateId: TemplateId;
  /** One of the template's five palettes, e.g. "botanical-sage-garden". */
  paletteId: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  venue: string;
  welcomeMessage: string;
  coverImage: ImageAsset;
  submissionsOpen: boolean;
}

export interface Memory {
  id: string;
  eventId: string;
  image: ImageAsset;
  caption: string;
  guestName?: string;
  moment: MemoryMoment;
  /** ISO timestamp. */
  createdAt: string;
  likes: number;
  hidden: boolean;
  /** True for memories added during this demo session from the upload form. */
  isGuestUpload?: boolean;
}

export type GalleryVisibility = "link" | "access-code" | "private";

export interface GallerySettings {
  visibility: GalleryVisibility;
  accessCode: string;
  requireApproval: boolean;
  allowGuestDownloads: boolean;
}

export interface Occasion {
  category: EventCategory;
  title: string;
  kicker: string;
  description: string;
  image: ImageAsset;
}
