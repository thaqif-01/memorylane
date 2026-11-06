import "server-only";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { MEMORIES_BUCKET } from "@/lib/supabase/env";
import { getAnonSupabase, getServiceSupabase, getUserSupabase } from "@/lib/supabase/server";
import { isUuid, isValidSlug } from "./limits";
import type { AdminMemory, EventThemeId, GuestMemory, MemoriesPage, WeddingEvent } from "./types";

// The data access layer for database-backed events. Pages, route handlers and
// server actions call these functions instead of querying Supabase directly,
// so every authorisation rule lives in one place.

const SIGNED_URL_SECONDS = 60 * 60;
const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/;
const EVENT_COLUMNS =
  "id, slug, groom_name, bride_name, event_title, event_date, venue, welcome_message, cover_image, theme, is_active, uploads_enabled";
const MEMORY_COLUMNS = "id, submission_id, guest_name, caption, image_path, thumb_path, width, height, size_bytes, created_at";

interface EventRow {
  id: string;
  slug: string;
  groom_name: string;
  bride_name: string;
  event_title: string;
  event_date: string | null;
  venue: string | null;
  welcome_message: string | null;
  cover_image: string | null;
  theme: string;
  is_active: boolean;
  uploads_enabled: boolean;
}

interface MemoryRow {
  id: string;
  submission_id: string;
  guest_name: string;
  caption: string | null;
  image_path: string;
  thumb_path: string;
  width: number | null;
  height: number | null;
  size_bytes: number | null;
  created_at: string;
}

function toEvent(row: EventRow, coverImageUrl: string | null): WeddingEvent {
  return {
    id: row.id,
    slug: row.slug,
    groomName: row.groom_name,
    brideName: row.bride_name,
    eventTitle: row.event_title,
    eventDate: row.event_date,
    venue: row.venue,
    welcomeMessage: row.welcome_message,
    coverImagePath: row.cover_image,
    coverImageUrl,
    theme: row.theme as EventThemeId,
    isActive: row.is_active,
    uploadsEnabled: row.uploads_enabled,
  };
}

/** Signs many storage paths in one request. Missing files map to undefined. */
async function signPaths(client: SupabaseClient, paths: string[]): Promise<Map<string, string>> {
  const unique = [...new Set(paths)];
  const signed = new Map<string, string>();
  if (unique.length === 0) return signed;
  const { data, error } = await client.storage.from(MEMORIES_BUCKET).createSignedUrls(unique, SIGNED_URL_SECONDS);
  if (error) throw new Error(`Could not sign photo URLs: ${error.message}`);
  for (const item of data ?? []) {
    if (item.path && item.signedUrl) signed.set(item.path, item.signedUrl);
  }
  return signed;
}

async function toMemories(client: SupabaseClient, rows: MemoryRow[]): Promise<AdminMemory[]> {
  const urls = await signPaths(client, rows.flatMap((r) => [r.image_path, r.thumb_path]));
  return rows.flatMap((row) => {
    const fullUrl = urls.get(row.image_path);
    if (!fullUrl) return [];
    return [
      {
        id: row.id,
        submissionId: row.submission_id,
        guestName: row.guest_name,
        caption: row.caption,
        createdAt: row.created_at,
        width: row.width,
        height: row.height,
        thumbUrl: urls.get(row.thumb_path) ?? fullUrl,
        fullUrl,
        imagePath: row.image_path,
        sizeBytes: row.size_bytes,
      },
    ];
  });
}

function toGuestMemory(memory: AdminMemory): GuestMemory {
  // Guests never receive storage paths or file sizes.
  const { id, submissionId, guestName, caption, createdAt, width, height, thumbUrl, fullUrl } = memory;
  return { id, submissionId, guestName, caption, createdAt, width, height, thumbUrl, fullUrl };
}

// ---------------------------------------------------------------------------
// Public (guest) reads
// ---------------------------------------------------------------------------

/**
 * Loads an active event for guests. Uses the anon key, so Row Level Security
 * decides visibility: inactive or unknown events come back as null.
 */
export async function getPublicEvent(slug: string): Promise<WeddingEvent | null> {
  if (!isValidSlug(slug)) return null;
  const { data, error } = await getAnonSupabase()
    .from("events")
    .select(EVENT_COLUMNS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle<EventRow>();
  if (error) throw new Error(`Could not load the event: ${error.message}`);
  if (!data) return null;

  let coverUrl: string | null = null;
  if (data.cover_image) {
    coverUrl = (await signPaths(getServiceSupabase(), [data.cover_image])).get(data.cover_image) ?? null;
  }
  return toEvent(data, coverUrl);
}

/** A page of an active event's album, newest first. */
export async function listPublicMemories(
  eventId: string,
  options: { before?: string | null; limit?: number } = {},
): Promise<MemoriesPage> {
  const limit = Math.min(Math.max(options.limit ?? 30, 1), 60);
  // RLS limits this to memories of active events.
  let query = getAnonSupabase()
    .from("memories")
    .select(MEMORY_COLUMNS)
    .eq("event_id", eventId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit + 1);
  // Photos from one submission share a timestamp, so the cursor carries the id
  // too; otherwise a page boundary inside a submission would skip photos.
  const cursor = parseCursor(options.before);
  if (cursor) {
    query = query.or(`created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id})`);
  }

  const { data, error } = await query.returns<MemoryRow[]>();
  if (error) throw new Error(`Could not load memories: ${error.message}`);
  const rows = data ?? [];
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  // The bucket is private; the service role only signs paths RLS just returned.
  const memories = (await toMemories(getServiceSupabase(), page)).map(toGuestMemory);
  return {
    memories,
    nextCursor: rows.length > limit && last ? `${last.created_at}|${last.id}` : null,
  };
}

function parseCursor(value: string | null | undefined): { createdAt: string; id: string } | null {
  if (!value) return null;
  const [createdAt, id] = value.split("|");
  // Kept verbatim (not re-parsed by Date) so Postgres' microseconds survive.
  // The strict pattern also keeps commas and brackets out of the filter.
  if (!createdAt || !TIMESTAMP.test(createdAt) || !isUuid(id)) return null;
  return { createdAt, id };
}

// ---------------------------------------------------------------------------
// Organiser access
// ---------------------------------------------------------------------------

export type OrganiserAccess =
  | { status: "signed-out" }
  | { status: "forbidden"; user: User }
  | { status: "ok"; user: User; event: WeddingEvent; supabase: SupabaseClient };

/**
 * The only gate for organiser features. Verifies the session with Supabase
 * Auth (not just the cookie), then confirms an event_organisers link for this
 * exact event. The returned client keeps acting as that user, so RLS applies
 * to everything done with it afterwards as a second line of defence.
 */
export async function getOrganiserAccess(slug: string): Promise<OrganiserAccess> {
  const supabase = await getUserSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "signed-out" };
  if (!isValidSlug(slug)) return { status: "forbidden", user };

  const { data: row } = await supabase.from("events").select(EVENT_COLUMNS).eq("slug", slug).maybeSingle<EventRow>();
  if (!row) return { status: "forbidden", user };

  const { data: link } = await supabase
    .from("event_organisers")
    .select("id")
    .eq("event_id", row.id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!link) return { status: "forbidden", user };

  let coverUrl: string | null = null;
  if (row.cover_image) coverUrl = (await signPaths(supabase, [row.cover_image])).get(row.cover_image) ?? null;
  return { status: "ok", user, event: toEvent(row, coverUrl), supabase };
}

/** Every memory of an event the caller organises, signed with the organiser's own session. */
export async function listAdminMemories(supabase: SupabaseClient, eventId: string): Promise<AdminMemory[]> {
  const rows: MemoryRow[] = [];
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("memories")
      .select(MEMORY_COLUMNS)
      .eq("event_id", eventId)
      .order("created_at", { ascending: false })
      .range(from, from + pageSize - 1)
      .returns<MemoryRow[]>();
    if (error) throw new Error(`Could not load memories: ${error.message}`);
    rows.push(...(data ?? []));
    if (!data || data.length < pageSize) break;
  }
  return toMemories(supabase, rows);
}

export { signPaths };
