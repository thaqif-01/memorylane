"use client";

import { Check, Download, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { useState, type Dispatch, type SetStateAction } from "react";
import { deleteMemories, getDownloadUrls, type ActionResult } from "@/app/[slug]/admin/actions";
import { Lightbox } from "@/components/wedding/lightbox";
import type { AdminMemory } from "@/lib/events/types";
import { downloadSingle } from "@/lib/events/zip";
import { formatBytes } from "@/lib/image-utils";

export function MemoriesTab({
  slug,
  memories,
  setMemories,
  onReload,
  onDownload,
  zipRunning,
}: {
  slug: string;
  memories: AdminMemory[];
  setMemories: Dispatch<SetStateAction<AdminMemory[]>>;
  onReload: () => Promise<ActionResult>;
  onDownload: (selection: AdminMemory[]) => void;
  zipRunning: boolean;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [preview, setPreview] = useState<number | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const selection = memories.filter((m) => selected.has(m.id));
  const allSelected = memories.length > 0 && selection.length === memories.length;

  function toggle(id: string) {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function remove(ids: string[]) {
    if (ids.length === 0) return;
    const question = ids.length === 1 ? "Delete this photo permanently? Guests will no longer see it." : `Delete ${ids.length} photos permanently? Guests will no longer see them.`;
    if (!window.confirm(question)) return;
    setBusy("delete");
    setNotice(null);
    const result = await deleteMemories(slug, ids);
    setBusy(null);
    if (!result.ok) return setNotice({ tone: "error", text: result.error });
    const gone = new Set(result.deleted);
    setMemories((list) => list.filter((m) => !gone.has(m.id)));
    setSelected((s) => new Set([...s].filter((id) => !gone.has(id))));
    setPreview(null);
    setNotice({ tone: "ok", text: `${gone.size} ${gone.size === 1 ? "photo" : "photos"} deleted.` });
  }

  async function downloadOne(memory: AdminMemory) {
    setBusy(`download-${memory.id}`);
    setNotice(null);
    try {
      const result = await getDownloadUrls(slug, [memory.id]);
      if (!result.ok) throw new Error(result.error);
      const url = result.urls[memory.id];
      if (!url) throw new Error("That photo is no longer available.");
      await downloadSingle(memory, url);
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "The download failed." });
    } finally {
      setBusy(null);
    }
  }

  async function reload() {
    setBusy("reload");
    const result = await onReload();
    setBusy(null);
    setNotice(result.ok ? null : { tone: "error", text: result.error });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-wedding text-3xl font-medium">
          {memories.length} {memories.length === 1 ? "memory" : "memories"}
        </h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={reload}
            disabled={busy === "reload"}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-bb-line bg-white px-4 text-sm font-bold text-bb-ink hover:border-bb-slate"
          >
            <RefreshCw className={`size-4 ${busy === "reload" ? "animate-spin" : ""}`} aria-hidden /> Refresh
          </button>
          <button
            type="button"
            onClick={() => onDownload(memories)}
            disabled={zipRunning || memories.length === 0}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-bb-ink px-4 text-sm font-bold text-white hover:bg-bb-deep disabled:opacity-50"
          >
            <Download className="size-4" aria-hidden /> Download all (ZIP)
          </button>
        </div>
      </div>

      {notice && (
        <p role={notice.tone === "error" ? "alert" : "status"} className={`mt-4 text-sm font-bold ${notice.tone === "error" ? "text-[#8a2f25]" : "text-bb-slate"}`}>
          {notice.text}
        </p>
      )}

      {memories.length === 0 ? (
        <p className="mt-10 font-wedding text-xl italic text-bb-slate">No memories have been shared yet.</p>
      ) : (
        <>
          {/* Selection toolbar: sticks to the bottom on phones, within reach of a thumb. */}
          <div className="sticky bottom-0 z-10 -mx-5 mt-6 border-y border-bb-line bg-bb-mist/95 px-5 py-3 backdrop-blur sm:top-0 sm:bottom-auto">
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 pr-2 text-sm font-bold">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => setSelected(allSelected ? new Set() : new Set(memories.map((m) => m.id)))}
                  className="size-5 accent-[#25364a]"
                />
                {selection.length > 0 ? `${selection.length} selected` : "Select all"}
              </label>
              <div className="ml-auto flex gap-2">
                <button
                  type="button"
                  onClick={() => onDownload(selection)}
                  disabled={selection.length === 0 || zipRunning}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-bb-line bg-white px-4 text-sm font-bold text-bb-ink hover:border-bb-slate disabled:opacity-40"
                >
                  <Download className="size-4" aria-hidden /> <span className="hidden sm:inline">Download</span> ZIP
                </button>
                <button
                  type="button"
                  onClick={() => remove(selection.map((m) => m.id))}
                  disabled={selection.length === 0 || busy === "delete"}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e9c5c0] bg-white px-4 text-sm font-bold text-[#8a2f25] hover:border-[#8a2f25] disabled:opacity-40"
                >
                  {busy === "delete" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Trash2 className="size-4" aria-hidden />} Delete
                </button>
              </div>
            </div>
          </div>

          <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
            {memories.map((m, i) => {
              const isSelected = selected.has(m.id);
              return (
                <li key={m.id}>
                  <div className={`relative overflow-hidden rounded-lg bg-bb-sky ring-offset-2 ring-offset-bb-mist ${isSelected ? "ring-2 ring-bb-ink" : ""}`}>
                    <button type="button" onClick={() => setPreview(i)} className="block w-full" aria-label={`Preview photo from ${m.guestName}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m.thumbUrl} alt="" loading="lazy" className="aspect-square w-full object-cover" />
                    </button>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isSelected}
                      aria-label={`Select photo from ${m.guestName}`}
                      onClick={() => toggle(m.id)}
                      className="absolute left-1.5 top-1.5 inline-flex size-11 items-center justify-center"
                    >
                      <span className={`inline-flex size-7 items-center justify-center rounded-full border-2 ${isSelected ? "border-bb-ink bg-bb-ink text-white" : "border-white bg-black/20 text-transparent"}`}>
                        <Check className="size-4" aria-hidden />
                      </span>
                    </button>
                  </div>
                  <div className="mt-2 flex items-start gap-1">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-bb-ink">{m.guestName}</p>
                      {m.caption && <p className="line-clamp-2 text-xs leading-snug text-bb-slate">{m.caption}</p>}
                      {m.sizeBytes ? <p className="mt-0.5 text-[0.7rem] text-bb-slate/80">{formatBytes(m.sizeBytes)}</p> : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadOne(m)}
                      aria-label={`Download photo from ${m.guestName}`}
                      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-bb-slate hover:bg-bb-sky hover:text-bb-ink"
                    >
                      {busy === `download-${m.id}` ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove([m.id])}
                      aria-label={`Delete photo from ${m.guestName}`}
                      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-bb-slate hover:bg-[#fdf1ef] hover:text-[#8a2f25]"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <Lightbox memories={memories} index={preview} onClose={() => setPreview(null)} onNavigate={setPreview} />
    </div>
  );
}
