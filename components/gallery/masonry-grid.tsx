"use client";

import type { ReactNode } from "react";
import type { Memory } from "@/lib/types";

// Balanced masonry: items are dealt to the shortest column so the reading order
// stays left-to-right. One layout per breakpoint keeps it server-renderable
// without measuring the window (hidden layouts don't load their images).
const LAYOUTS = [
  { columns: 1, className: "flex gap-6 sm:hidden" },
  { columns: 2, className: "hidden gap-6 sm:flex lg:hidden" },
  { columns: 3, className: "hidden gap-8 lg:flex xl:hidden" },
  { columns: 4, className: "hidden gap-8 xl:flex" },
];

function distribute(memories: Memory[], columns: number): Memory[][] {
  const result: Memory[][] = Array.from({ length: columns }, () => []);
  const heights = new Array<number>(columns).fill(0);
  for (const memory of memories) {
    const target = heights.indexOf(Math.min(...heights));
    result[target].push(memory);
    // Image height relative to width, plus a rough allowance for the caption.
    heights[target] += memory.image.height / memory.image.width + 0.45;
  }
  return result;
}

export function MasonryGrid({ memories, renderItem }: { memories: Memory[]; renderItem: (m: Memory) => ReactNode }) {
  return (
    <>
      {LAYOUTS.map((layout) => (
        <div key={layout.columns} className={layout.className}>
          {distribute(memories, layout.columns).map((column, i) => (
            <ul key={i} className="flex min-w-0 flex-1 flex-col gap-6 lg:gap-8">
              {column.map((memory) => (
                <li key={memory.id}>{renderItem(memory)}</li>
              ))}
            </ul>
          ))}
        </div>
      ))}
    </>
  );
}
