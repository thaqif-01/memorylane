"use client";

import { ArrowLeft, Camera, CheckCircle2, ImageOff, Lock, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Logo } from "@/components/layout/logo";
import { backdropClass, TemplatePageHeader, TemplateTopDecor } from "@/components/event/templates";
import { Button, ButtonLink } from "@/components/ui/button";
import { DemoBadge } from "@/components/ui/demo-badge";
import { demoActions, useDemoState } from "@/lib/demo-store";
import { formatEventDate } from "@/lib/format";
import { MasonryGrid } from "./masonry-grid";
import { MemoryCard } from "./memory-card";
import { MemoryImage } from "./memory-image";
import { MemoryModal } from "./memory-modal";

// The shared wedding album. Deliberately simple: no sorting, no filters, just
// the photos and words in the order they arrived, newest first.
// Guests can view memories but never download them: original photos are
// downloadable only from the organiser dashboard.
export function AlbumView() {
  const { event, memories, lastAddedId } = useDemoState();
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
    <div className={`relative flex min-h-dvh flex-col ${backdropClass(event.templateId)}`}>
      <TemplateTopDecor templateId={event.templateId} />
      <header className="relative border-b border-line bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
          <Link href="/event/demo" className="inline-flex min-h-11 items-center gap-2 font-bold text-ink hover:text-rosewood">
            <ArrowLeft className="size-4" aria-hidden />
            Invitation
          </Link>
          <div className="hidden sm:block">
            <Logo variant="compact" />
          </div>
          <DemoBadge className="text-rosewood" />
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-7xl flex-1 overflow-x-clip px-4 pb-20 pt-12 sm:px-8 sm:pt-16">
        {/* The template's own heading: florals, a drawing title block or confetti. */}
        <TemplatePageHeader templateId={event.templateId} eyebrow="The shared album" title={event.name} meta={`${formatEventDate(event.date)} · ${event.venue}`} />
        <section className={`relative mx-auto ${event.templateId === "modern" ? "max-w-5xl text-left" : "max-w-2xl text-center"}`}>
          <p className={`mt-6 max-w-lg text-lg leading-relaxed text-ink ${event.templateId === "modern" ? "" : "mx-auto font-serif italic"}`}>
            Shared by your fellow guests. Tap a photo to see it up close.
          </p>
          <p className="mt-6 text-ink">
            <span className="font-sans text-3xl font-semibold tabular-nums text-burgundy">{shown.length}</span>{" "}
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
              renderItem={(memory, compact) =>
                compact ? (
                  <button
                    type="button"
                    onClick={() => setOpenId(memory.id)}
                    aria-label={`Open memory${memory.guestName ? ` from ${memory.guestName}` : ""}: ${memory.caption}`}
                    className={`block w-full cursor-pointer overflow-hidden rounded-md shadow-[0_6px_16px_-10px_rgb(43_3_12/0.5)] transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood ${
                      memory.id === lastAddedId ? "ring-2 ring-rosewood ring-offset-2 ring-offset-ivory" : ""
                    }`}
                  >
                    <MemoryImage image={memory.image} sizes="33vw" priority={shown.indexOf(memory) < 3} />
                  </button>
                ) : (
                  <MemoryCard
                    templateId={event.templateId}
                    memory={memory}
                    onOpen={(m) => setOpenId(m.id)}
                    highlighted={memory.id === lastAddedId}
                    priority={memory.id === shown[0].id}
                    index={shown.indexOf(memory)}
                  />
                )
              }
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
      />
    </div>
  );
}

function EmptyAlbum({ submissionsOpen }: { submissionsOpen: boolean }) {
  return (
    <div className="mx-auto max-w-xl rounded-t-full bg-card px-6 pb-14 pt-24 text-center">
      <ImageOff className="mx-auto size-7 text-rosewood" aria-hidden />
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
