"use client";

import { ExternalLink, Images, LayoutDashboard, Loader2, LogOut, QrCode, Settings } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { getDownloadUrls, refreshMemories } from "@/app/[slug]/admin/actions";
import { Floral } from "@/components/wedding/floral";
import { coupleNames } from "@/lib/events/format";
import type { AdminMemory, WeddingEvent } from "@/lib/events/types";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { downloadZip } from "@/lib/events/zip";
import { MemoriesTab } from "./memories-tab";
import { OverviewTab } from "./overview-tab";
import { QrTab } from "./qr-tab";
import { SettingsTab } from "./settings-tab";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "memories", label: "Memories", icon: Images },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "qr", label: "QR code", icon: QrCode },
] as const;

export type TabId = (typeof TABS)[number]["id"];

export interface ZipState {
  running: boolean;
  done: number;
  total: number;
  message: string | null;
}

// The organiser dashboard. Everything it shows was loaded on the server after
// verifying this organiser for this event; every change goes through a server
// action that verifies again.
export function WeddingDashboard({
  event,
  initialMemories,
  guestUrl,
  organiserEmail,
}: {
  event: WeddingEvent;
  initialMemories: AdminMemory[];
  guestUrl: string;
  organiserEmail: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [memories, setMemories] = useState(initialMemories);
  const [zip, setZip] = useState<ZipState>({ running: false, done: 0, total: 0, message: null });
  const [signingOut, setSigningOut] = useState(false);

  const reload = useCallback(async () => {
    const result = await refreshMemories(event.slug);
    if (result.ok) setMemories(result.memories);
    return result;
  }, [event.slug]);

  const download = useCallback(
    async (selection: AdminMemory[]) => {
      if (selection.length === 0 || zip.running) return;
      setZip({ running: true, done: 0, total: selection.length, message: null });
      try {
        const signed = await getDownloadUrls(event.slug, selection.map((m) => m.id));
        if (!signed.ok) throw new Error(signed.error);
        const { added, failed } = await downloadZip(event, selection, signed.urls, (done, total) =>
          setZip((z) => ({ ...z, done, total })),
        );
        setZip({
          running: false,
          done: added,
          total: selection.length,
          message: failed ? `ZIP saved with ${added} photos. ${failed} couldn't be downloaded.` : `ZIP saved with ${added} ${added === 1 ? "photo" : "photos"}.`,
        });
      } catch (error) {
        setZip({ running: false, done: 0, total: 0, message: error instanceof Error ? error.message : "The download failed." });
      }
    },
    [event, zip.running],
  );

  async function signOut() {
    setSigningOut(true);
    await getBrowserSupabase().auth.signOut().catch(() => undefined);
    router.replace(`/${event.slug}/admin/login`);
    router.refresh();
  }

  return (
    <div className="flex min-h-svh flex-1 flex-col">
      <header className="relative isolate overflow-clip border-b border-bb-line bg-white">
        <Floral name="corner" flip="x" sizes="260px" className="absolute -right-16 -top-16 -z-10 w-60 opacity-70" />
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-6 gap-y-3 px-5 pb-4 pt-6">
          <div className="min-w-0">
            <p className="text-[0.72rem] font-bold uppercase tracking-[0.28em] text-bb-slate">Organiser dashboard</p>
            <h1 className="mt-1 font-wedding text-[1.9rem] font-medium leading-tight sm:text-4xl">{coupleNames(event)}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Link
              href={`/${event.slug}`}
              target="_blank"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-bb-line bg-white px-4 font-bold text-bb-ink hover:border-bb-slate"
            >
              Guest page <ExternalLink className="size-3.5" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={signOut}
              disabled={signingOut}
              title={`Signed in as ${organiserEmail}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-bold text-bb-slate hover:bg-bb-sky/60 hover:text-bb-ink"
            >
              {signingOut ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LogOut className="size-4" aria-hidden />}
              Sign out
            </button>
          </div>
        </div>
        <nav aria-label="Dashboard sections" className="mx-auto max-w-6xl px-2 sm:px-3">
          <ul className="grid grid-cols-4 sm:flex sm:gap-1" role="tablist">
            {TABS.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={`flex min-h-14 w-full flex-col items-center justify-center gap-1 border-b-2 px-1 text-[0.78rem] font-bold transition-colors sm:min-h-12 sm:flex-row sm:gap-2 sm:px-3 sm:text-[0.95rem] ${
                    tab === id ? "border-bb-ink text-bb-ink" : "border-transparent text-bb-slate hover:text-bb-ink"
                  }`}
                >
                  <Icon className="size-4" aria-hidden />
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {(zip.running || zip.message) && (
        <div role="status" aria-live="polite" className="border-b border-bb-line bg-bb-sky/60 px-5 py-3 text-center text-sm font-bold text-bb-ink">
          {zip.running ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="size-4 animate-spin" aria-hidden /> Preparing ZIP… {zip.done} of {zip.total}
            </span>
          ) : (
            <span>
              {zip.message}{" "}
              <button type="button" onClick={() => setZip((z) => ({ ...z, message: null }))} className="ml-2 underline underline-offset-4">
                Dismiss
              </button>
            </span>
          )}
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:py-10">
        {tab === "overview" && (
          <OverviewTab event={event} memories={memories} onDownloadAll={() => download(memories)} zipRunning={zip.running} onOpenTab={setTab} />
        )}
        {tab === "memories" && (
          <MemoriesTab slug={event.slug} memories={memories} setMemories={setMemories} onReload={reload} onDownload={download} zipRunning={zip.running} />
        )}
        {tab === "settings" && <SettingsTab event={event} />}
        {tab === "qr" && <QrTab event={event} guestUrl={guestUrl} />}
      </main>
    </div>
  );
}
