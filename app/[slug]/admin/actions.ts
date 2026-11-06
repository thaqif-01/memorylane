"use server";

import { cleanText, EVENT_NAME_MAX, EVENT_TITLE_MAX, isUuid, storagePaths, VENUE_MAX, WELCOME_MAX } from "@/lib/events/limits";
import { getOrganiserAccess, listAdminMemories, signPaths } from "@/lib/events/server";
import type { AdminMemory } from "@/lib/events/types";
import { MEMORIES_BUCKET } from "@/lib/supabase/env";

// Organiser actions. Each one re-checks access on the server for this exact
// event (never trusting the dashboard UI), then works through the organiser's
// own Supabase session so Row Level Security applies as well.

export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; error: string };

const DENIED = { ok: false as const, error: "Your session has ended or you don't have access to this event. Please sign in again." };

async function access(slug: string) {
  const result = await getOrganiserAccess(slug);
  return result.status === "ok" ? result : null;
}

export async function refreshMemories(slug: string): Promise<ActionResult<{ memories: AdminMemory[] }>> {
  const a = await access(slug);
  if (!a) return DENIED;
  try {
    return { ok: true, memories: await listAdminMemories(a.supabase, a.event.id) };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "We couldn't load the memories. Please try again." };
  }
}

export async function deleteMemories(slug: string, ids: string[]): Promise<ActionResult<{ deleted: string[] }>> {
  const a = await access(slug);
  if (!a) return DENIED;
  const clean = [...new Set(ids)].filter(isUuid).slice(0, 500);
  if (clean.length === 0) return { ok: false, error: "Choose at least one photo to delete." };

  const { data, error } = await a.supabase
    .from("memories")
    .delete()
    .eq("event_id", a.event.id)
    .in("id", clean)
    .select("id, image_path, thumb_path");
  if (error) {
    console.error(error);
    return { ok: false, error: "We couldn't delete those photos. Please try again." };
  }
  const rows = data ?? [];
  const paths = rows.flatMap((r) => [r.image_path as string, r.thumb_path as string]);
  if (paths.length > 0) {
    const removed = await a.supabase.storage.from(MEMORIES_BUCKET).remove(paths);
    // The rows are already gone, so guests can no longer see the photos;
    // log a storage hiccup rather than reporting the delete as failed.
    if (removed.error) console.error("Storage cleanup failed", removed.error);
  }
  return { ok: true, deleted: rows.map((r) => r.id as string) };
}

/** Fresh signed URLs for downloading full-size photos (ZIP or single). */
export async function getDownloadUrls(slug: string, ids: string[]): Promise<ActionResult<{ urls: Record<string, string> }>> {
  const a = await access(slug);
  if (!a) return DENIED;
  const clean = [...new Set(ids)].filter(isUuid);
  if (clean.length === 0) return { ok: true, urls: {} };

  const urls: Record<string, string> = {};
  for (let i = 0; i < clean.length; i += 500) {
    const { data, error } = await a.supabase
      .from("memories")
      .select("id, image_path")
      .eq("event_id", a.event.id)
      .in("id", clean.slice(i, i + 500));
    if (error) return { ok: false, error: "We couldn't prepare the download. Please try again." };
    const signed = await signPaths(a.supabase, (data ?? []).map((r) => r.image_path as string));
    for (const row of data ?? []) {
      const url = signed.get(row.image_path as string);
      if (url) urls[row.id as string] = url;
    }
  }
  return { ok: true, urls };
}

export interface EventSettingsInput {
  groomName: string;
  brideName: string;
  eventTitle: string;
  eventDate: string;
  venue: string;
  welcomeMessage: string;
  uploadsEnabled: boolean;
}

export async function updateEventSettings(slug: string, input: EventSettingsInput): Promise<ActionResult> {
  const a = await access(slug);
  if (!a) return DENIED;

  const groomName = cleanText(input.groomName, EVENT_NAME_MAX);
  const brideName = cleanText(input.brideName, EVENT_NAME_MAX);
  const eventTitle = cleanText(input.eventTitle, EVENT_TITLE_MAX);
  const venue = cleanText(input.venue, VENUE_MAX);
  const welcome = cleanText(input.welcomeMessage, WELCOME_MAX);
  const date = typeof input.eventDate === "string" ? input.eventDate.trim() : "";

  if (!groomName || !brideName) return { ok: false, error: "Please fill in both names." };
  if (!eventTitle) return { ok: false, error: "Please add an event title, for example “The Wedding of”." };
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))) {
    return { ok: false, error: "That date doesn't look right." };
  }

  const { error } = await a.supabase
    .from("events")
    .update({
      groom_name: groomName,
      bride_name: brideName,
      event_title: eventTitle,
      event_date: date || null,
      venue: venue || null,
      welcome_message: welcome || null,
      uploads_enabled: Boolean(input.uploadsEnabled),
    })
    .eq("id", a.event.id);
  if (error) {
    console.error(error);
    return { ok: false, error: "We couldn't save those changes. Please try again." };
  }
  return { ok: true };
}

export async function setUploadsEnabled(slug: string, enabled: boolean): Promise<ActionResult> {
  const a = await access(slug);
  if (!a) return DENIED;
  const { error } = await a.supabase.from("events").update({ uploads_enabled: Boolean(enabled) }).eq("id", a.event.id);
  if (error) return { ok: false, error: "We couldn't change that setting. Please try again." };
  return { ok: true };
}

/**
 * Points the event at a cover image the organiser just uploaded (straight to
 * storage, allowed by the "Organisers upload covers" policy), or clears it.
 */
export async function setCoverImage(slug: string, path: string | null): Promise<ActionResult<{ coverUrl: string | null }>> {
  const a = await access(slug);
  if (!a) return DENIED;
  const storage = a.supabase.storage.from(MEMORIES_BUCKET);
  const previous = a.event.coverImagePath;

  if (path !== null) {
    const prefix = storagePaths.coverPrefix(a.event.id);
    const name = path.startsWith(prefix) ? path.slice(prefix.length) : "";
    if (!/^[0-9a-f-]{36}\.jpg$/.test(name)) return { ok: false, error: "That cover image path isn't valid." };
    const info = await storage.info(path);
    if (info.error || !info.data) return { ok: false, error: "The cover image didn't finish uploading. Please try again." };
  }

  const { error } = await a.supabase.from("events").update({ cover_image: path }).eq("id", a.event.id);
  if (error) {
    console.error(error);
    return { ok: false, error: "We couldn't update the cover image. Please try again." };
  }
  if (previous && previous !== path) await storage.remove([previous]);

  const coverUrl = path ? ((await signPaths(a.supabase, [path])).get(path) ?? null) : null;
  return { ok: true, coverUrl };
}
