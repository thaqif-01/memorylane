"use client";

import { ArrowLeft, Camera, CheckCircle2, Download, Eye, ImageOff, KeyRound, Lock, MapPin, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { LogoMark } from "@/components/layout/logo";
import { Button, ButtonLink } from "@/components/ui/button";
import { DemoBadge } from "@/components/ui/demo-badge";
import { demoActions, useDemoState } from "@/lib/demo-store";
import { downloadMemory } from "@/lib/download";
import { formatEventDate } from "@/lib/format";
import { MOMENT_LABELS } from "@/lib/mock-data";
import type { GalleryVisibility, Memory, MemoryMoment } from "@/lib/types";
import { MasonryGrid } from "./masonry-grid";
import { MemoryCard } from "./memory-card";
import { MemoryModal } from "./memory-modal";

type Sort = "newest" | "oldest" | "loved";

const VISIBILITY_LABEL: Record<GalleryVisibility, { icon: typeof Eye; text: string }> = {
  link: { icon: Eye, text: "Visible to anyone with the link" },
  "access-code": { icon: KeyRound, text: "Guests with the access code" },
  private: { icon: Lock, text: "Private to the hosts" },
};

const SORTERS: Record<Sort, (a: Memory, b: Memory) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
  loved: (a, b) => b.likes - a.likes,
};

export function AlbumView() {
  const { event, memories, settings, lastAddedId } = useDemoState();
  const [moment, setMoment] = useState<MemoryMoment | "all">("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [openId, setOpenId] = useState<string | null>(null);

  const visible = useMemo(() => memories.filter((m) => !m.hidden), [memories]);
  const shown = useMemo(
    () => visible.filter((m) => moment === "all" || m.moment === moment).sort(SORTERS[sort]),
    [visible, moment, sort],
  );
  const counts = useMemo(() => {
    const result: Partial<Record<MemoryMoment, number>> = {};
    for (const m of visible) result[m.moment] = (result[m.moment] ?? 0) + 1;
    return result;
  }, [visible]);
  const guestCount = new Set(visible.map((m) => m.guestName ?? `anon-${m.id}`)).size;

  const openIndex = shown.findIndex((m) => m.id === openId);
  const openMemory = openIndex >= 0 ? shown[openIndex] : null;
  const lastAdded = lastAddedId ? visible.find((m) => m.id === lastAddedId) : undefined;
  const Visibility = VISIBILITY_LABEL[settings.visibility];

  return (
    <div className="flex min-h-dvh flex-col bg-ivory">
      <header className="border-b border-line bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/event/demo" className="inline-flex items-center gap-2 text-sm text-ink hover:text-charcoal">
            <ArrowLeft className="size-4" aria-hidden />
            <span className="hidden sm:inline">Back to invitation</span>
            <span className="sm:hidden">Invitation</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 text-charcoal" aria-label="MemoryLane home">
            <LogoMark className="size-6" />
            <span className="hidden font-serif text-xl sm:inline">
              Memory<span className="italic">Lane</span>
            </span>
          </Link>
          <DemoBadge className="text-champagne-deep" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 pb-20 pt-12 sm:px-8">
        <section className="flex flex-col justify-between gap-8 border-b border-line pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-champagne-deep">The shared album</p>
            <h1 className="mt-3 font-serif text-4xl leading-tight text-charcoal sm:text-6xl">{event.name}</h1>
            <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span>{formatEventDate(event.date)}</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-4" aria-hidden /> {event.venue}
              </span>
            </p>
            <p className="mt-5 text-lg text-ink">
              <span className="font-serif text-3xl text-charcoal">{visible.length}</span>{" "}
              {visible.length === 1 ? "memory" : "memories"} from {guestCount} {guestCount === 1 ? "guest" : "guests"}
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Visibility.icon className="size-3.5" aria-hidden /> {Visibility.text}
              </span>
              <span aria-hidden>·</span>
              <span>Sample memories for demonstration. Hearts and uploads stay in this browser.</span>
            </p>
          </div>
          {event.submissionsOpen ? (
            <ButtonLink href="/event/demo/upload" size="lg" className="self-start lg:self-auto">
              <Camera className="size-4" aria-hidden /> Upload Another Memory
            </ButtonLink>
          ) : (
            <p className="inline-flex items-center gap-2 self-start rounded-full border border-line px-4 py-2 text-sm text-muted">
              <Lock className="size-4" aria-hidden /> Submissions are closed
            </p>
          )}
        </section>

        {lastAdded && (
          <div className="mt-6 flex animate-fade-up items-center justify-between gap-4 rounded-xl border border-sage/40 bg-sage-soft px-4 py-3 text-sm text-sage-deep" role="status">
            <p className="flex items-center gap-2">
              <CheckCircle2 className="size-4 shrink-0" aria-hidden />
              Your memory is now in the album. It&apos;s highlighted below.
            </p>
            <button
              type="button"
              onClick={() => demoActions.clearLastAdded()}
              className="inline-flex size-8 items-center justify-center rounded-full hover:bg-sage/20"
              aria-label="Dismiss"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {visible.length > 0 && (
          <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label="Filter by moment">
              <div className="flex gap-2">
                {(["all", ...Object.keys(MOMENT_LABELS)] as (MemoryMoment | "all")[]).map((key) => {
                  const count = key === "all" ? visible.length : (counts[key] ?? 0);
                  const active = moment === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setMoment(key)}
                      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm transition-colors ${
                        active ? "border-charcoal bg-charcoal text-ivory" : "border-line bg-white text-ink hover:border-charcoal/25"
                      }`}
                    >
                      {key === "all" ? "All" : MOMENT_LABELS[key]}
                      <span className={active ? "text-ivory/60" : "text-muted"}>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-muted">
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="h-9 rounded-full border border-line bg-white px-3 text-sm text-charcoal focus:border-champagne focus:outline-none"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="loved">Most loved</option>
              </select>
            </label>
          </div>
        )}

        <div className="mt-8">
          {visible.length === 0 ? (
            <EmptyAlbum submissionsOpen={event.submissionsOpen} />
          ) : shown.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center">
              <p className="font-serif text-2xl text-charcoal">
                No {moment !== "all" ? MOMENT_LABELS[moment].toLowerCase() : ""} memories yet
              </p>
              <p className="mt-2 text-muted">Try another moment, or be the first to add one.</p>
              <Button variant="secondary" className="mt-6" onClick={() => setMoment("all")}>
                Show all memories
              </Button>
            </div>
          ) : (
            <MasonryGrid
              memories={shown}
              renderItem={(memory) => (
                <MemoryCard memory={memory} onOpen={(m) => setOpenId(m.id)} highlighted={memory.id === lastAddedId} />
              )}
            />
          )}
        </div>
      </main>

      <MemoryModal
        memory={openMemory}
        onClose={() => setOpenId(null)}
        position={openMemory ? { index: openIndex, total: shown.length } : undefined}
        onPrev={openIndex > 0 ? () => setOpenId(shown[openIndex - 1].id) : undefined}
        onNext={openIndex >= 0 && openIndex < shown.length - 1 ? () => setOpenId(shown[openIndex + 1].id) : undefined}
        actions={
          settings.allowGuestDownloads && openMemory ? <GuestDownloadButton key={openMemory.id} memory={openMemory} /> : undefined
        }
      />
    </div>
  );
}

function GuestDownloadButton({ memory }: { memory: Memory }) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Button
        variant="secondary"
        className="h-10"
        onClick={() => {
          setFailed(false);
          downloadMemory(memory).catch(() => setFailed(true));
        }}
      >
        <Download className="size-4" aria-hidden /> Download
      </Button>
      {failed && (
        <p role="alert" className="w-full text-sm text-danger">
          This photo couldn&apos;t be downloaded.
        </p>
      )}
    </>
  );
}

function EmptyAlbum({ submissionsOpen }: { submissionsOpen: boolean }) {
  return (
    <div className="rounded-3xl border border-dashed border-line bg-white/60 px-6 py-20 text-center">
      <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-champagne-soft text-champagne-deep">
        <ImageOff className="size-6" aria-hidden />
      </span>
      <h2 className="mt-5 font-serif text-3xl text-charcoal">No memories yet</h2>
      <p className="mx-auto mt-2 max-w-sm text-muted">
        The album is waiting for its first photo. Share one from the celebration and it will appear here.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        {submissionsOpen && (
          <ButtonLink href="/event/demo/upload">
            <Camera className="size-4" aria-hidden /> Upload the first memory
          </ButtonLink>
        )}
        <Button variant="secondary" onClick={() => demoActions.resetDemo()}>
          <RotateCcw className="size-4" aria-hidden /> Restore sample memories
        </Button>
      </div>
    </div>
  );
}
