"use client";

import type { Memory } from "@/lib/types";
import { LikeButton } from "./like-button";
import { MemoryImage } from "./memory-image";

interface MemoryCardProps {
  memory: Memory;
  onOpen: (memory: Memory) => void;
  highlighted?: boolean;
  /** The first card is usually the largest visible image, so load it eagerly. */
  priority?: boolean;
  /** Position in the album, used to vary the hand-placed tilt. */
  index?: number;
}

// Slight, varied tilts make the album read like prints placed in a scrapbook.
// Phones keep cards straight so tapping stays easy.
const TILTS = ["sm:-rotate-[0.8deg]", "sm:rotate-[0.6deg]", "sm:rotate-[1deg]", "sm:-rotate-[0.5deg]"];

// A mounted print: the photo on a slim cream mat, the guest's words in italic
// serif beneath it, and only the name and heart below that.
export function MemoryCard({ memory, onOpen, highlighted, priority, index = 0 }: MemoryCardProps) {
  return (
    <article
      className={`group bg-card p-2.5 shadow-soft transition-transform duration-500 hover:rotate-0 ${TILTS[index % TILTS.length]} ${
        highlighted ? "ring-2 ring-rosewood ring-offset-4 ring-offset-ivory" : ""
      }`}
    >
      <button
        type="button"
        onClick={() => onOpen(memory)}
        className="block w-full text-left"
        aria-label={`Open memory${memory.guestName ? ` from ${memory.guestName}` : ""}: ${memory.caption}`}
      >
        <MemoryImage
          image={memory.image}
          priority={priority}
          sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          imageClassName="transition-transform duration-700 group-hover:scale-[1.02]"
        />
        <p className="line-clamp-4 px-2 pt-4 font-serif text-[1.1rem] italic leading-snug text-burgundy">
          &ldquo;{memory.caption}&rdquo;
        </p>
      </button>
      <div className="flex items-center justify-between gap-3 px-2 pb-1.5 pt-3">
        <p className="min-w-0 truncate text-xs uppercase tracking-[0.16em] text-muted">{memory.guestName ?? "A guest"}</p>
        <LikeButton memory={memory} />
      </div>
    </article>
  );
}
