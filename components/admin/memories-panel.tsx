"use client";

import { Check, Download, Eye, EyeOff, Loader2, Maximize2, Search, Trash2 } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { MemoryImage } from "@/components/gallery/memory-image";
import { MemoryModal } from "@/components/gallery/memory-modal";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { demoActions, useDemoState } from "@/lib/demo-store";
import { formatTimestamp } from "@/lib/format";
import { MOMENT_LABELS } from "@/lib/mock-data";
import type { Memory } from "@/lib/types";
import { Feedback, PageHeader } from "./admin-ui";
import { useDownloads } from "./use-downloads";

type Filter = "all" | "visible" | "hidden";

export function MemoriesPanel() {
  const { event, memories } = useDemoState();
  const downloads = useDownloads(event);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const sorted = useMemo(() => [...memories].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [memories]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sorted.filter((m) => {
      if (filter === "visible" && m.hidden) return false;
      if (filter === "hidden" && !m.hidden) return false;
      if (!q) return true;
      return m.caption.toLowerCase().includes(q) || (m.guestName ?? "").toLowerCase().includes(q);
    });
  }, [sorted, query, filter]);

  // Selection only counts memories that still exist.
  const selectedMemories = sorted.filter((m) => selected.has(m.id));
  const allShownSelected = shown.length > 0 && shown.every((m) => selected.has(m.id));
  const previewIndex = shown.findIndex((m) => m.id === previewId);
  const preview = previewIndex >= 0 ? shown[previewIndex] : (sorted.find((m) => m.id === previewId) ?? null);
  const toDelete = sorted.find((m) => m.id === deleteId) ?? null;

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllShown() {
    setSelected((current) => {
      const next = new Set(current);
      if (allShownSelected) shown.forEach((m) => next.delete(m.id));
      else shown.forEach((m) => next.add(m.id));
      return next;
    });
  }

  function setHidden(memory: Memory, hidden: boolean) {
    demoActions.setHidden(memory.id, hidden);
    downloads.setFeedback({
      tone: "success",
      message: hidden ? "Memory hidden. Guests won't see it in the album." : "Memory is visible in the album again.",
    });
  }

  function confirmDelete() {
    if (!toDelete) return;
    demoActions.deleteMemory(toDelete.id);
    setSelected((current) => {
      const next = new Set(current);
      next.delete(toDelete.id);
      return next;
    });
    if (previewId === toDelete.id) setPreviewId(null);
    setDeleteId(null);
    downloads.setFeedback({ tone: "success", message: "Memory deleted. You can restore the sample set from Settings." });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Photo collection"
        title="Memories"
        actions={
          <Button onClick={() => downloads.downloadZip(sorted)} disabled={downloads.busy || sorted.length === 0}>
            {downloads.progress ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden /> Preparing {downloads.progress.done}/{downloads.progress.total}
              </>
            ) : (
              <>
                <Download className="size-4" aria-hidden /> Download All Memories
              </>
            )}
          </Button>
        }
      >
        {memories.length} memories in total, {memories.filter((m) => m.hidden).length} hidden from guests.
      </PageHeader>

      <div className="flex flex-col gap-3 rounded-lg border border-line bg-ivory p-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search captions or guest names</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search captions or guest names"
            className="h-10 w-full rounded-lg border border-line bg-card pl-10 pr-4 text-sm focus:border-rosewood focus:outline-none focus:ring-2 focus:ring-rosewood/25"
          />
        </label>
        <div className="flex gap-1 rounded-lg border border-line bg-card p-1" role="group" aria-label="Filter memories">
          {(["all", "visible", "hidden"] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`h-9 flex-1 rounded-md px-3.5 text-sm capitalize transition-colors sm:flex-none ${
                filter === f ? "bg-burgundy text-ivory" : "text-ink hover:bg-burgundy/5"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={toggleAllShown}
          disabled={shown.length === 0}
          className="inline-flex items-center gap-2 text-sm text-ink hover:text-burgundy disabled:opacity-50"
        >
          <span className={`inline-flex size-5 items-center justify-center rounded border ${allShownSelected ? "border-burgundy bg-burgundy text-ivory" : "border-burgundy/30 bg-card"}`}>
            {allShownSelected && <Check className="size-3.5" />}
          </span>
          {allShownSelected ? "Clear selection" : `Select all ${shown.length}`}
        </button>
        {selectedMemories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted">{selectedMemories.length} selected</span>
            <Button size="sm" variant="secondary" onClick={() => downloads.downloadZip(selectedMemories)} disabled={downloads.busy}>
              <Download className="size-4" aria-hidden /> Download selected (ZIP)
            </Button>
          </div>
        )}
      </div>

      {downloads.feedback && <Feedback tone={downloads.feedback.tone}>{downloads.feedback.message}</Feedback>}

      {shown.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-ivory px-6 py-16 text-center">
          <p className="font-serif text-2xl text-burgundy">{memories.length === 0 ? "No memories yet" : "Nothing matches"}</p>
          <p className="mt-2 text-sm text-muted">
            {memories.length === 0
              ? "When guests share photos they'll appear here. You can restore the sample set from Settings."
              : "Try a different search or filter."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {shown.map((memory, index) => {
            const isSelected = selected.has(memory.id);
            return (
              <li
                key={memory.id}
                className={`flex flex-col overflow-hidden rounded-lg border bg-ivory transition-shadow ${
                  isSelected ? "border-burgundy shadow-soft" : "border-line"
                }`}
              >
                <div className="relative">
                  <button type="button" onClick={() => setPreviewId(memory.id)} className="block w-full" aria-label={`Preview memory from ${memory.guestName ?? "a guest"}`}>
                    <MemoryImage
                      image={{ ...memory.image, width: 4, height: 3 }}
                      priority={index === 0}
                      sizes="(min-width: 1536px) 20vw, (min-width: 1280px) 26vw, (min-width: 640px) 40vw, 92vw"
                      className={memory.hidden ? "opacity-45" : ""}
                    />
                  </button>
                  <label className="absolute left-3 top-3 inline-flex size-8 cursor-pointer items-center justify-center rounded-lg bg-card/90 shadow-sm">
                    <span className="sr-only">Select memory from {memory.guestName ?? "a guest"}</span>
                    <input type="checkbox" checked={isSelected} onChange={() => toggle(memory.id)} className="size-4 accent-burgundy" />
                  </label>
                  {memory.hidden && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-burgundy/85 px-2.5 py-1 text-sm text-ivory">
                      <EyeOff className="size-3" aria-hidden /> Hidden
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="line-clamp-2 text-sm leading-relaxed text-ink">{memory.caption}</p>
                  <p className="mt-3 font-bold text-burgundy">{memory.guestName ?? "Anonymous guest"}</p>
                  <p className="text-sm text-muted">
                    {MOMENT_LABELS[memory.moment]} · {formatTimestamp(memory.createdAt)}
                  </p>
                  <div className="mt-4 flex items-center gap-1 border-t border-line pt-3">
                    <IconAction label="Preview" onClick={() => setPreviewId(memory.id)}>
                      <Maximize2 className="size-4" />
                    </IconAction>
                    <IconAction label="Download photo" onClick={() => downloads.downloadOne(memory)}>
                      <Download className="size-4" />
                    </IconAction>
                    <IconAction label={memory.hidden ? "Show in album" : "Hide from album"} onClick={() => setHidden(memory, !memory.hidden)}>
                      {memory.hidden ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                    </IconAction>
                    <IconAction label="Delete" danger onClick={() => setDeleteId(memory.id)}>
                      <Trash2 className="size-4" />
                    </IconAction>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <MemoryModal
        memory={preview}
        onClose={() => setPreviewId(null)}
        showLike={false}
        position={previewIndex >= 0 ? { index: previewIndex, total: shown.length } : undefined}
        onPrev={previewIndex > 0 ? () => setPreviewId(shown[previewIndex - 1].id) : undefined}
        onNext={previewIndex >= 0 && previewIndex < shown.length - 1 ? () => setPreviewId(shown[previewIndex + 1].id) : undefined}
        actions={
          preview && (
            <>
              <Button size="sm" onClick={() => downloads.downloadOne(preview)}>
                <Download className="size-4" aria-hidden /> Download Photo
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setHidden(preview, !preview.hidden)}>
                {preview.hidden ? <Eye className="size-4" aria-hidden /> : <EyeOff className="size-4" aria-hidden />}
                {preview.hidden ? "Show" : "Hide"}
              </Button>
              <Button size="sm" variant="ghost" className="text-danger hover:bg-danger/8" onClick={() => setDeleteId(preview.id)}>
                <Trash2 className="size-4" aria-hidden /> Delete
              </Button>
            </>
          )
        }
      />

      <Modal open={Boolean(toDelete)} onClose={() => setDeleteId(null)} title="Delete this memory?" size="sm">
        {toDelete && (
          <div className="p-5">
            <div className="flex gap-4">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-champagne">
                <Image src={toDelete.image.src} alt="" fill sizes="80px" unoptimized={toDelete.image.src.startsWith("data:")} className="object-cover" />
              </div>
              <div className="min-w-0 text-sm">
                <p className="font-bold text-burgundy">{toDelete.guestName ?? "Anonymous guest"}</p>
                <p className="mt-1 line-clamp-3 text-muted">{toDelete.caption}</p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-ink">
              This removes the photo and caption from the album and the dashboard. If you only want to keep it from
              guests, hide it instead.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setDeleteId(null)}>
                Cancel
              </Button>
              {!toDelete.hidden && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setHidden(toDelete, true);
                    setDeleteId(null);
                  }}
                >
                  <EyeOff className="size-4" aria-hidden /> Hide instead
                </Button>
              )}
              <Button variant="danger" onClick={confirmDelete}>
                <Trash2 className="size-4" aria-hidden /> Delete memory
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function IconAction({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`inline-flex size-9 items-center justify-center rounded-lg transition-colors ${
        danger ? "text-danger hover:bg-danger/8" : "text-ink hover:bg-burgundy/5"
      } ${danger ? "ml-auto" : ""}`}
    >
      {children}
    </button>
  );
}
