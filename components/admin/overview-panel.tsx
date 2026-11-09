"use client";

import { ArrowRight, Download, ExternalLink, EyeOff, Heart, Images, Loader2, MessageSquareText, QrCode, Users } from "lucide-react";
import Link from "next/link";
import { MemoryImage } from "@/components/gallery/memory-image";
import { Button, ButtonLink } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { DEMO_CREDENTIALS } from "@/lib/mock-data";
import { demoActions, useDemoState } from "@/lib/demo-store";
import { formatEventDate, formatTimestamp } from "@/lib/format";
import { CATEGORY_LABELS } from "@/lib/themes";
import { Feedback, PageHeader, Panel, StatusPill } from "./admin-ui";
import { useDownloads } from "./use-downloads";

export function OverviewPanel() {
  const { event, memories } = useDemoState();
  const downloads = useDownloads(event);

  const recent = [...memories].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const messages = memories.filter((m) => m.caption.trim().length > 0).length;
  const guests = new Set(memories.filter((m) => m.guestName).map((m) => m.guestName)).size;
  const anonymous = memories.filter((m) => !m.guestName).length;
  const hearts = memories.reduce((sum, m) => sum + m.likes, 0);
  const hidden = memories.filter((m) => m.hidden).length;

  const stats = [
    { label: "Total photos", value: memories.length, icon: Images },
    { label: "Total messages", value: messages, icon: MessageSquareText },
    { label: "Guests contributing", value: guests + (anonymous ? 1 : 0), icon: Users, note: anonymous ? `incl. ${anonymous} anonymous` : undefined },
    { label: "Hearts received", value: hearts, icon: Heart },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={CATEGORY_LABELS[event.category]}
        title={`Welcome back, ${DEMO_CREDENTIALS.hostName}`}
        actions={
          <>
            <Button onClick={() => downloads.downloadZip(memories)} disabled={downloads.busy}>
              {downloads.progress ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden /> Preparing {downloads.progress.done}/{downloads.progress.total}
                </>
              ) : (
                <>
                  <Download className="size-4" aria-hidden /> Download All (ZIP)
                </>
              )}
            </Button>
            <ButtonLink href="/event/demo/album" variant="secondary" target="_blank">
              Open album <ExternalLink className="size-4" aria-hidden />
            </ButtonLink>
          </>
        }
      >
        Here&apos;s how <span className="text-burgundy">{event.name}</span> is coming together.
        <span className="mt-2 block text-sm">
          Simulated demo dashboard: sample memories, stored only in this browser.
        </span>
      </PageHeader>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label} className="rounded-lg border border-line bg-ivory p-4 sm:p-5">
            <div className="flex items-center justify-between text-muted">
              <p className="text-sm">{stat.label}</p>
              <stat.icon className="size-4" aria-hidden />
            </div>
            <p className="mt-3 font-sans text-4xl font-semibold tabular-nums tracking-tight text-burgundy sm:text-5xl">{stat.value}</p>
            {stat.note && <p className="mt-1 text-sm text-muted">{stat.note}</p>}
          </li>
        ))}
      </ul>

      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Recent uploads"
          actions={
            <Link href="/admin/memories" className="inline-flex items-center gap-1 text-sm font-bold text-rosewood hover:underline">
              View all <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        >
          {recent.length === 0 ? (
            <p className="rounded-md border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
              No memories yet. Share the QR code with guests to get started.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((memory, index) => (
                <li key={memory.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <MemoryImage
                    image={{ ...memory.image, width: 1, height: 1 }}
                    sizes="56px"
                    priority={index === 0}
                    className="w-14 shrink-0 rounded-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-burgundy">{memory.guestName ?? "Anonymous guest"}</p>
                    <p className="truncate text-sm text-muted">{memory.caption}</p>
                  </div>
                  <div className="hidden shrink-0 text-right text-sm text-muted sm:block">
                    {formatTimestamp(memory.createdAt)}
                    {memory.hidden && (
                      <span className="mt-1 flex items-center justify-end gap-1 text-rosewood">
                        <EyeOff className="size-3" aria-hidden /> Hidden
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="Event status">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusPill open={event.submissionsOpen} />
                <Link href="/admin/event" className="text-sm text-rosewood hover:underline">
                  Edit details
                </Link>
              </div>
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Date</dt>
                  <dd className="text-right text-burgundy">{formatEventDate(event.date)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Venue</dt>
                  <dd className="text-right text-burgundy">{event.venue}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Hidden from album</dt>
                  <dd className="text-burgundy">{hidden}</dd>
                </div>
              </dl>
              <div className="border-t border-line pt-5">
                <Switch
                  id="overview-submissions"
                  label="Accept new memories"
                  description="Closing submissions keeps the album viewable but disables uploads."
                  checked={event.submissionsOpen}
                  onChange={(open) => demoActions.updateEvent({ submissionsOpen: open })}
                />
              </div>
            </div>
          </Panel>

          <Panel title="Keep everything">
            <p className="text-sm text-muted">Download every photo with a README of captions and guest names.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={() => downloads.downloadZip(memories)} disabled={downloads.busy}>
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
              <ButtonLink href="/admin/qr" variant="secondary">
                <QrCode className="size-4" aria-hidden /> QR code
              </ButtonLink>
            </div>
            {downloads.feedback && (
              <div className="mt-4">
                <Feedback tone={downloads.feedback.tone}>{downloads.feedback.message}</Feedback>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
