"use client";

import { Download, Loader2 } from "lucide-react";
import type { AdminMemory, WeddingEvent } from "@/lib/events/types";
import { formatTimestamp } from "@/lib/format";
import type { TabId } from "./wedding-dashboard";

export function OverviewTab({
  event,
  memories,
  onDownloadAll,
  zipRunning,
  onOpenTab,
}: {
  event: WeddingEvent;
  memories: AdminMemory[];
  onDownloadAll: () => void;
  zipRunning: boolean;
  onOpenTab: (tab: TabId) => void;
}) {
  const submissions = new Map<string, AdminMemory>();
  for (const memory of memories) if (!submissions.has(memory.submissionId)) submissions.set(memory.submissionId, memory);
  const messages = [...submissions.values()].filter((m) => m.caption?.trim()).length;
  const recent = memories.slice(0, 8);

  const stats = [
    { label: "Photos uploaded", value: memories.length },
    { label: "Guest contributions", value: submissions.size },
    { label: "Messages", value: messages },
  ];

  return (
    <div className="space-y-12">
      <section aria-label="Totals">
        <dl className="grid grid-cols-3 divide-x divide-bb-line border-y border-bb-line">
          {stats.map((s) => (
            <div key={s.label} className="px-2 py-5 text-center sm:px-6 sm:py-7">
              <dt className="text-[0.7rem] font-bold uppercase leading-tight tracking-[0.14em] text-bb-slate sm:text-xs sm:tracking-[0.2em]">{s.label}</dt>
              <dd className="mt-2 font-wedding text-[2.4rem] font-medium leading-none text-bb-ink lining-nums sm:text-6xl">{s.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-bb-slate">
            Guest uploads are{" "}
            <button type="button" onClick={() => onOpenTab("settings")} className="font-bold text-bb-ink underline decoration-bb-soft underline-offset-4">
              {event.uploadsEnabled ? "open" : "paused"}
            </button>
            .
          </p>
          <button
            type="button"
            onClick={onDownloadAll}
            disabled={zipRunning || memories.length === 0}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-bb-ink px-6 font-bold text-white hover:bg-bb-deep disabled:opacity-50"
          >
            {zipRunning ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Download className="size-4" aria-hidden />}
            Download all as ZIP
          </button>
        </div>
      </section>

      <section aria-labelledby="recent-title">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="recent-title" className="font-wedding text-3xl font-medium">Recent uploads</h2>
          {memories.length > 0 && (
            <button type="button" onClick={() => onOpenTab("memories")} className="min-h-11 text-sm font-bold text-bb-ink underline decoration-bb-soft underline-offset-4">
              Manage all
            </button>
          )}
        </div>
        {recent.length === 0 ? (
          <p className="mt-6 font-wedding text-xl italic text-bb-slate">No memories yet. Share the QR code with your guests to get started.</p>
        ) : (
          <ul className="mt-6 divide-y divide-bb-line">
            {recent.map((m) => (
              <li key={m.id} className="flex items-center gap-4 py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.thumbUrl} alt="" className="size-16 shrink-0 rounded-md object-cover sm:size-20" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-bb-ink">{m.guestName}</p>
                  {m.caption && <p className="line-clamp-2 text-sm text-bb-slate">{m.caption}</p>}
                </div>
                <p className="hidden shrink-0 text-xs text-bb-slate sm:block">{formatTimestamp(m.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
