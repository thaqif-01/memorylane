"use client";

import { ArrowLeft, Camera, CheckCircle2, Download, ImageOff, Lock, MapPin, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Logo } from "@/components/layout/logo";
import { Botanical } from "@/components/ui/botanical";
import { Button, ButtonLink } from "@/components/ui/button";
import { DemoBadge } from "@/components/ui/demo-badge";
import { demoActions, useDemoState } from "@/lib/demo-store";
import { downloadMemory } from "@/lib/download";
import { formatEventDate } from "@/lib/format";
import type { Memory } from "@/lib/types";
import { MasonryGrid } from "./masonry-grid";
import { MemoryCard } from "./memory-card";
import { MemoryModal } from "./memory-modal";

// The shared wedding album. Deliberately simple: no sorting, no filters, just
// the photos and words in the order they arrived, newest first.
export function AlbumView() {
  const { event, memories, settings, lastAddedId } = useDemoState();
  const [openId, setOpenId] = useState<string | null>(null);

  const shown = useMemo(
    () => memories.filter((m) => !m.hidden).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [memories],
  );
  const guestCount = new Set(shown.map((m) => m.guestName ?? `anon-${m.id}`)).size;

  const openIndex = shown.findIndex((m) => m.id === openId);
  const openMemory = openIndex >= 0 ? shown[openIndex] : null;
  const lastAdded = lastAddedId ? shown.find((m) => m.id === lastAddedId) : undefined;

  return (
    <div className="flex min-h-dvh flex-col bg-ivory">
      <header className="border-b border-line bg-ivory">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
          <Link href="/event/demo" className="inline-flex min-h-11 items-center gap-2 font-bold text-ink hover:text-wine">
            <ArrowLeft className="size-4" aria-hidden />
            Invitation
          </Link>
          <Logo variant="compact" className="hidden sm:inline-flex" />
          <DemoBadge className="text-wine" />
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-7xl flex-1 overflow-x-clip px-4 pb-20 pt-12 sm:px-8 sm:pt-16">
        {/* Rose sprays frame the album title like the opening page of a keepsake book. */}
        <Botanical name="roseCornerSpray" className="absolute -left-10 top-0 hidden w-64 text-wine/40 lg:block" />
        <Botanical name="roseCornerSpray" flip="x" className="absolute -right-10 top-0 hidden w-64 text-wine/40 lg:block" />
        <section className="relative mx-auto max-w-2xl text-center">
          <Botanical name="roseSprigDivider" className="mx-auto w-44 text-wine/75" />
          <h1 className="mt-4 font-serif text-[2.4rem] leading-tight sm:text-[3.4rem]">{event.name}</h1>
          <p className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-muted">
            <span className="font-bold text-wine">{formatEventDate(event.date)}</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-4" aria-hidden /> {event.venue}
            </span>
          </p>
          <p className="mx-auto mt-6 max-w-lg font-serif text-xl italic leading-relaxed text-ink">
            Every photo and wish here was shared by a guest. Tap any memory to see it up close.
          </p>
          <p className="mt-6 text-ink">
            <span className="font-serif text-3xl text-burgundy">{shown.length}</span>{" "}
            {shown.length === 1 ? "memory" : "memories"} from {guestCount} {guestCount === 1 ? "guest" : "guests"}
          </p>
          <div className="mt-7">
            {event.submissionsOpen ? (
              <ButtonLink href="/event/demo/upload" size="lg">
                <Camera className="size-5" aria-hidden /> Upload Another Memory
              </ButtonLink>
            ) : (
              <p className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-muted">
                <Lock className="size-4" aria-hidden /> The hosts have closed new submissions
              </p>
            )}
          </div>
          <p className="mt-5 text-sm text-muted">
            Sample memories for demonstration. Hearts and new uploads stay in this browser.
          </p>
        </section>

        {lastAdded && (
          <div
            className="mx-auto mt-10 flex max-w-2xl animate-fade-up items-center justify-between gap-4 rounded-xl border border-success/30 bg-success-soft px-4 py-2 text-success"
            role="status"
          >
            <p className="flex items-center gap-2">
              <CheckCircle2 className="size-4 shrink-0" aria-hidden />
              Your memory is in the album, highlighted below.
            </p>
            <button
              type="button"
              onClick={() => demoActions.clearLastAdded()}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-success/10"
              aria-label="Dismiss"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )}

        <div className="mt-12">
          {shown.length === 0 ? (
            <EmptyAlbum submissionsOpen={event.submissionsOpen} />
          ) : (
            <MasonryGrid
              memories={shown}
              renderItem={(memory) => (
                <MemoryCard
                  memory={memory}
                  onOpen={(m) => setOpenId(m.id)}
                  highlighted={memory.id === lastAddedId}
                  priority={memory.id === shown[0].id}
                  index={shown.indexOf(memory)}
                />
              )}
            />
          )}
        </div>
      </main>

      <MemoryModal
        memory={openMemory}
        onClose={() => setOpenId(null)}
        showDetails={false}
        onPrev={openIndex > 0 ? () => setOpenId(shown[openIndex - 1].id) : undefined}
        onNext={openIndex >= 0 && openIndex < shown.length - 1 ? () => setOpenId(shown[openIndex + 1].id) : undefined}
        actions={
          settings.allowGuestDownloads && openMemory ? (
            <GuestDownloadButton key={openMemory.id} memory={openMemory} />
          ) : undefined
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
        className="h-11"
        onClick={() => {
          setFailed(false);
          downloadMemory(memory).catch(() => setFailed(true));
        }}
      >
        <Download className="size-4" aria-hidden /> Download
      </Button>
      {failed && (
        <p role="alert" className="w-full text-sm text-danger">
          This photo couldn&apos;t be downloaded. Please try again.
        </p>
      )}
    </>
  );
}

function EmptyAlbum({ submissionsOpen }: { submissionsOpen: boolean }) {
  return (
    <div className="mx-auto max-w-xl rounded-t-full bg-card px-6 pb-14 pt-24 text-center">
      <ImageOff className="mx-auto size-7 text-wine" aria-hidden />
      <h2 className="mt-5 font-serif text-3xl">No memories yet</h2>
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
