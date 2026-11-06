import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { isSameOrigin, jsonError, readJson, serverError } from "@/lib/events/http";
import { MAX_PHOTOS_PER_SUBMISSION, storagePaths } from "@/lib/events/limits";
import { getPublicEvent } from "@/lib/events/server";
import type { UploadSlotsResponse } from "@/lib/events/types";
import { MEMORIES_BUCKET } from "@/lib/supabase/env";
import { getServiceSupabase } from "@/lib/supabase/server";

// Step 1 of a guest submission: hand out one signed upload URL per photo.
//
// The server decides every storage path (inside this event's folder), so a
// guest can never write anywhere else. Signed URLs expire after two hours and
// work for exactly one file. The bucket itself enforces the 10 MB limit and
// the JPG/PNG/WebP allow-list, whatever the browser claims.
export async function POST(request: NextRequest, ctx: RouteContext<"/api/events/[slug]/uploads">) {
  if (!isSameOrigin(request)) return jsonError("This request must come from the guestbook page.", 403);

  try {
    const { slug } = await ctx.params;
    const body = (await readJson(request).catch(() => null)) as { count?: unknown } | null;
    const count = typeof body?.count === "number" ? Math.floor(body.count) : 0;
    if (count < 1 || count > MAX_PHOTOS_PER_SUBMISSION) {
      return jsonError(`Please choose between 1 and ${MAX_PHOTOS_PER_SUBMISSION} photos.`, 400);
    }

    const event = await getPublicEvent(slug);
    if (!event) return jsonError("We couldn't find this guestbook.", 404);
    if (!event.uploadsEnabled) return jsonError("The couple has paused new uploads for now.", 403);

    const storage = getServiceSupabase().storage.from(MEMORIES_BUCKET);
    const slots = await Promise.all(
      Array.from({ length: count }, async () => {
        const memoryId = randomUUID();
        const fullPath = storagePaths.memoryFull(event.id, memoryId);
        const thumbPath = storagePaths.memoryThumb(event.id, memoryId);
        const [full, thumb] = await Promise.all([
          storage.createSignedUploadUrl(fullPath),
          storage.createSignedUploadUrl(thumbPath),
        ]);
        if (full.error || thumb.error) throw full.error ?? thumb.error;
        return {
          memoryId,
          full: { path: fullPath, signedUrl: full.data.signedUrl },
          thumb: { path: thumbPath, signedUrl: thumb.data.signedUrl },
        };
      }),
    );

    const response: UploadSlotsResponse = { submissionId: randomUUID(), slots };
    return Response.json(response, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return serverError(error);
  }
}
