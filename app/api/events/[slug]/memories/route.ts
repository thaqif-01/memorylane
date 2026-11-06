import type { NextRequest } from "next/server";
import { isSameOrigin, jsonError, readJson, serverError } from "@/lib/events/http";
import { CAPTION_MAX, cleanText, GUEST_NAME_MAX, isUuid, MAX_PHOTOS_PER_SUBMISSION, storagePaths } from "@/lib/events/limits";
import { getPublicEvent, listPublicMemories } from "@/lib/events/server";
import type { SubmitMemoriesRequest } from "@/lib/events/types";
import { MEMORIES_BUCKET } from "@/lib/supabase/env";
import { getServiceSupabase } from "@/lib/supabase/server";

const MAX_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/** The shared album, newest first, one page at a time. */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/events/[slug]/memories">) {
  try {
    const { slug } = await ctx.params;
    const event = await getPublicEvent(slug);
    if (!event) return jsonError("We couldn't find this guestbook.", 404);

    const before = request.nextUrl.searchParams.get("before");
    const limit = Number(request.nextUrl.searchParams.get("limit") ?? 30) || 30;
    const page = await listPublicMemories(event.id, { before, limit });
    // Signed URLs are personal and short-lived, so never cache this response.
    return Response.json(page, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return serverError(error);
  }
}

/**
 * Step 2 of a guest submission: record the photos that were uploaded with the
 * signed URLs. Paths are rebuilt from the memory ids, and each file is checked
 * in storage (exists, size, type) before a row is written.
 */
export async function POST(request: NextRequest, ctx: RouteContext<"/api/events/[slug]/memories">) {
  if (!isSameOrigin(request)) return jsonError("This request must come from the guestbook page.", 403);

  try {
    const { slug } = await ctx.params;
    const body = (await readJson(request).catch(() => null)) as Partial<SubmitMemoriesRequest> | null;
    if (!body) return jsonError("We couldn't read that submission.", 400);

    const guestName = cleanText(body.guestName, GUEST_NAME_MAX);
    const caption = cleanText(body.caption, CAPTION_MAX);
    const photos = Array.isArray(body.photos) ? body.photos : [];

    if (!guestName) return jsonError("Please add your name so the couple knows who shared these.", 400);
    if (!isUuid(body.submissionId)) return jsonError("That submission looks incomplete. Please try again.", 400);
    if (photos.length < 1 || photos.length > MAX_PHOTOS_PER_SUBMISSION) {
      return jsonError(`Please share between 1 and ${MAX_PHOTOS_PER_SUBMISSION} photos.`, 400);
    }
    const ids = new Set<string>();
    for (const photo of photos) {
      if (!isUuid(photo?.memoryId) || ids.has(photo.memoryId)) {
        return jsonError("That submission looks incomplete. Please try again.", 400);
      }
      ids.add(photo.memoryId);
    }

    const event = await getPublicEvent(slug);
    if (!event) return jsonError("We couldn't find this guestbook.", 404);
    if (!event.uploadsEnabled) return jsonError("The couple has paused new uploads for now.", 403);

    const service = getServiceSupabase();
    const storage = service.storage.from(MEMORIES_BUCKET);

    const rows = [];
    for (const photo of photos) {
      const imagePath = storagePaths.memoryFull(event.id, photo.memoryId);
      const thumbPath = storagePaths.memoryThumb(event.id, photo.memoryId);
      const [full, thumb] = await Promise.all([storage.info(imagePath), storage.info(thumbPath)]);
      if (full.error || thumb.error || !full.data || !thumb.data) {
        return jsonError("One of your photos didn't finish uploading. Please try again.", 400);
      }
      const size = full.data.size ?? 0;
      const type = full.data.contentType ?? "";
      if (size <= 0 || size > MAX_BYTES || !IMAGE_TYPES.has(type)) {
        await storage.remove([imagePath, thumbPath]);
        return jsonError("One of your photos isn't a supported image under 10 MB.", 400);
      }
      rows.push({
        id: photo.memoryId,
        event_id: event.id,
        submission_id: body.submissionId,
        guest_name: guestName,
        caption: caption || null,
        image_path: imagePath,
        thumb_path: thumbPath,
        width: clampDimension(photo.width),
        height: clampDimension(photo.height),
        size_bytes: size,
      });
    }

    const { error } = await service.from("memories").insert(rows);
    if (error) {
      // 23505: these ids were already submitted (e.g. a double tap).
      if (error.code === "23505") return jsonError("These photos have already been shared.", 409);
      throw error;
    }
    return Response.json({ saved: rows.length }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return serverError(error);
  }
}

function clampDimension(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value > 0 && value <= 10000 ? value : null;
}
