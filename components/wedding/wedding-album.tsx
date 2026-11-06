"use client";

import { ImageOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { GuestMemory } from "@/lib/events/types";
import { Floral } from "./floral";
import { Lightbox } from "./lightbox";
import { useMemoriesFeed } from "./memories-feed";
import { ShareMemoriesButton, useShareMemories } from "./share-memories";

// Balanced masonry: photos are dealt to the shortest column so reading order
// stays left to right and new pages append without reshuffling. Two columns
// on phones keeps the album lively; hidden layouts never load their images.
const LAYOUTS = [
  { columns: 2, className: "flex gap-3 md:hidden" },
  { columns: 3, className: "hidden gap-5 md:flex xl:hidden" },
  { columns: 4, className: "hidden gap-6 xl:flex" },
];

function distribute(memories: GuestMemory[], columns: number) {
  const result: { memory: GuestMemory; index: number }[][] = Array.from({ length: columns }, () => []);
  const heights = new Array<number>(columns).fill(0);
  memories.forEach((memory, index) => {
    const target = heights.indexOf(Math.min(...heights));
    result[target].push({ memory, index });
    const ratio = memory.width && memory.height ? memory.height / memory.width : 1;
    heights[target] += ratio + (memory.caption ? 0.32 : 0.16);
  });
  return result;
}

export function WeddingAlbum({ slug }: { slug: string }) {
  const { version } = useShareMemories();
  const feed = useMemoriesFeed(slug, { refreshKey: version });
  const [open, setOpen] = useState<number | null>(null);

  if (feed.status === "loading") {
    return (
      <div className="flex gap-3 md:gap-5" aria-busy="true" aria-label="Loading the album">
        {[0, 1, 2].map((col) => (
          <div key={col} className={`flex flex-1 flex-col gap-3 md:gap-5 ${col === 2 ? "hidden md:flex" : ""}`}>
            {[1.25, 0.8, 1.1].map((ratio, i) => (
              <div key={i} className="animate-pulse rounded-lg bg-bb-sky/70" style={{ aspectRatio: `1 / ${ratio + col * 0.08}` }} />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (feed.status === "error") {
    return (
      <div className="mx-auto max-w-sm py-16 text-center" role="alert">
        <ImageOff className="mx-auto size-8 text-bb-slate" aria-hidden />
        <p className="mt-4 font-wedding text-2xl">The album didn&apos;t load</p>
        <p className="mt-2 text-bb-slate">{feed.error}</p>
        <button type="button" onClick={feed.retry} className="mt-6 inline-flex min-h-12 items-center rounded-full border border-bb-soft bg-white px-6 font-bold hover:border-bb-slate">
          Try again
        </button>
      </div>
    );
  }

  if (feed.memories.length === 0) {
    return (
      <div className="relative mx-auto max-w-md py-14 text-center">
        <Floral name="rose" sizes="128px" className="mx-auto w-28 opacity-90" />
        <p className="mt-4 font-wedding text-3xl leading-tight">No memories yet</p>
        <p className="mx-auto mt-3 max-w-xs text-bb-slate">Be the first to share a photo from the celebration.</p>
        <ShareMemoriesButton className="mt-8" />
      </div>
    );
  }

  return (
    <>
      {LAYOUTS.map((layout) => (
        <div key={layout.columns} className={layout.className}>
          {distribute(feed.memories, layout.columns).map((column, c) => (
            <ul key={c} className="flex min-w-0 flex-1 flex-col gap-3 md:gap-5">
              {column.map(({ memory, index }) => (
                <li key={memory.id}>
                  <AlbumTile memory={memory} onOpen={() => setOpen(index)} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      ))}

      <div className="mt-10 flex flex-col items-center gap-3">
        {feed.error && <p className="text-sm text-[#8a2f25]" role="alert">{feed.error}</p>}
        {feed.hasMore ? (
          <button
            type="button"
            onClick={feed.loadMore}
            disabled={feed.loadingMore}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-bb-soft bg-white px-7 font-bold text-bb-ink hover:border-bb-slate disabled:opacity-60"
          >
            {feed.loadingMore && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {feed.loadingMore ? "Loading…" : "Show more memories"}
          </button>
        ) : (
          <p className="font-wedding text-lg italic text-bb-slate">
            {feed.memories.length} {feed.memories.length === 1 ? "memory" : "memories"} shared with love
          </p>
        )}
      </div>

      <Lightbox memories={feed.memories} index={open} onClose={() => setOpen(null)} onNavigate={setOpen} />
    </>
  );
}

function AlbumTile({ memory, onOpen }: { memory: GuestMemory; onOpen: () => void }) {
  const ratio = memory.width && memory.height ? `${memory.width} / ${memory.height}` : "4 / 5";
  return (
    <figure>
      <button
        type="button"
        onClick={onOpen}
        className="group block w-full overflow-hidden rounded-lg bg-bb-sky/60"
        aria-label={`Open photo from ${memory.guestName}`}
      >
        {/* Signed, short-lived storage URL, already resized on upload. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={memory.thumbUrl}
          alt={memory.caption ? `Photo from ${memory.guestName}: ${memory.caption}` : `Photo from ${memory.guestName}`}
          loading="lazy"
          decoding="async"
          className="block w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          style={{ aspectRatio: ratio }}
        />
      </button>
      <figcaption className="px-0.5 pt-2">
        <p className="font-wedding text-[1.05rem] font-semibold leading-tight text-bb-ink">{memory.guestName}</p>
        {memory.caption && <p className="mt-0.5 line-clamp-3 text-sm leading-snug text-bb-slate">{memory.caption}</p>}
      </figcaption>
    </figure>
  );
}

/** A small strip of the latest photos for the invitation page. */
export function RecentMemories({ slug, albumHref }: { slug: string; albumHref: string }) {
  const { version } = useShareMemories();
  const feed = useMemoriesFeed(slug, { pageSize: 6, refreshKey: version });

  if (feed.status === "loading") {
    return (
      <ul className="grid grid-cols-3 gap-2" aria-hidden>
        {Array.from({ length: 3 }, (_, i) => (
          <li key={i} className="aspect-[4/5] animate-pulse rounded-md bg-bb-sky/70" />
        ))}
      </ul>
    );
  }
  if (feed.status === "error" || feed.memories.length === 0) {
    return (
      <p className="text-center font-wedding text-xl italic text-bb-slate">
        {feed.status === "error" ? "The album will appear here shortly." : "The album is waiting for its first memory."}
      </p>
    );
  }
  return (
    <ul className="grid grid-cols-3 gap-2 sm:gap-3">
      {feed.memories.slice(0, 6).map((memory, i) => (
        <li key={memory.id} className={i >= 3 ? "hidden sm:block" : ""}>
          <Link href={albumHref} className="block overflow-hidden rounded-md" aria-label={`See ${memory.guestName}'s photo in the album`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={memory.thumbUrl} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-700 hover:scale-[1.04]" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
