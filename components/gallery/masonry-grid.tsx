"use client";

import type { ReactNode } from "react";
import type { Memory } from "@/lib/types";

// Balanced masonry, three photos across: items are dealt to the shortest
// column so the reading order stays left-to-right. Phones and tablets get
// compact photo-only tiles (tap one to see its words); wide screens get the
// full prints with captions. One layout per breakpoint keeps it
// server-renderable without measuring the window (hidden layouts don't load
// their images).
const LAYOUTS = [
  { key: "compact", compact: true, className: "flex gap-2 sm:gap-3 lg:hidden", columnGap: "gap-2 sm:gap-3" },
  { key: "full", compact: false, className: "hidden gap-8 lg:flex", columnGap: "gap-8" },
];
const COLUMNS = 3;

function distribute(memories: Memory[], columns: number, compact: boolean): Memory[][] {
  const result: Memory[][] = Array.from({ length: columns }, () => []);
  const heights = new Array<number>(columns).fill(0);
  for (const memory of memories) {
    const target = heights.indexOf(Math.min(...heights));
    result[target].push(memory);
    // Image height relative to width, plus a rough allowance for the caption on full prints.
    heights[target] += memory.image.height / memory.image.width + (compact ? 0.05 : 0.45);
  }
  return result;
}

export function MasonryGrid({
  memories,
  renderItem,
}: {
  memories: Memory[];
  /** `compact`: a photo-only tile for the three-across phone layout. */
  renderItem: (m: Memory, compact: boolean) => ReactNode;
}) {
  return (
    <>
      {LAYOUTS.map((layout) => (
        <div key={layout.key} className={layout.className}>
          {distribute(memories, COLUMNS, layout.compact).map((column, i) => (
            <ul key={i} className={`flex min-w-0 flex-1 flex-col ${layout.columnGap}`}>
              {column.map((memory) => (
                <li key={memory.id}>{renderItem(memory, layout.compact)}</li>
              ))}
            </ul>
          ))}
        </div>
      ))}
    </>
  );
}
