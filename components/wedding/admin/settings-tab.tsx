"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type ReactNode } from "react";
import { setCoverImage, updateEventSettings, type EventSettingsInput } from "@/app/[slug]/admin/actions";
import { EVENT_NAME_MAX, EVENT_TITLE_MAX, storagePaths, VENUE_MAX, WELCOME_MAX } from "@/lib/events/limits";
import type { WeddingEvent } from "@/lib/events/types";
import { preparePhoto } from "@/lib/events/upload-client";
import { ACCEPT_ATTRIBUTE, validateImageFile } from "@/lib/image-utils";
import { MEMORIES_BUCKET } from "@/lib/supabase/env";
import { getBrowserSupabase } from "@/lib/supabase/client";

const input =
  "mt-1.5 block w-full rounded-xl border border-bb-line bg-white px-4 text-base text-bb-ink focus:border-bb-slate focus:outline-none focus:ring-2 focus:ring-bb-sky";

function Field({ label, hint, children }: { label: string; hint?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-bold text-bb-ink">
        {label}
      </label>
      {children(id)}
      {hint && <p className="mt-1 text-xs text-bb-slate">{hint}</p>}
    </div>
  );
}

export function SettingsTab({ event }: { event: WeddingEvent }) {
  const router = useRouter();
  const [form, setForm] = useState<EventSettingsInput>({
    groomName: event.groomName,
    brideName: event.brideName,
    eventTitle: event.eventTitle,
    eventDate: event.eventDate ?? "",
    venue: event.venue ?? "",
    welcomeMessage: event.welcomeMessage ?? "",
    uploadsEnabled: event.uploadsEnabled,
  });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const set = <K extends keyof EventSettingsInput>(key: K, value: EventSettingsInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const result = await updateEventSettings(event.slug, form);
    setSaving(false);
    if (!result.ok) return setNotice({ tone: "error", text: result.error });
    setNotice({ tone: "ok", text: "Saved. Guests see the changes straight away." });
    router.refresh();
  }

  return (
    <div className="grid gap-14 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <form onSubmit={save} className="space-y-6" noValidate>
        <h2 className="font-wedding text-3xl font-medium">Event details</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Groom's name">
            {(id) => <input id={id} value={form.groomName} maxLength={EVENT_NAME_MAX} onChange={(e) => set("groomName", e.target.value)} className={`${input} h-13`} />}
          </Field>
          <Field label="Bride's name">
            {(id) => <input id={id} value={form.brideName} maxLength={EVENT_NAME_MAX} onChange={(e) => set("brideName", e.target.value)} className={`${input} h-13`} />}
          </Field>
        </div>
        <Field label="Event title" hint="Shown above the names, e.g. “The Wedding of” or “Majlis Perkahwinan”.">
          {(id) => <input id={id} value={form.eventTitle} maxLength={EVENT_TITLE_MAX} onChange={(e) => set("eventTitle", e.target.value)} className={`${input} h-13`} />}
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Wedding date" hint="Leave empty to show “Date to be announced”.">
            {(id) => <input id={id} type="date" value={form.eventDate} onChange={(e) => set("eventDate", e.target.value)} className={`${input} h-13`} />}
          </Field>
          <Field label="Venue" hint="Leave empty to show “Venue to be announced”.">
            {(id) => <input id={id} value={form.venue} maxLength={VENUE_MAX} onChange={(e) => set("venue", e.target.value)} className={`${input} h-13`} />}
          </Field>
        </div>
        <Field label="Welcome message">
          {(id) => (
            <textarea id={id} rows={4} value={form.welcomeMessage} maxLength={WELCOME_MAX} onChange={(e) => set("welcomeMessage", e.target.value)} className={`${input} resize-y py-3 leading-relaxed`} />
          )}
        </Field>

        <div className="flex items-start justify-between gap-6 border-y border-bb-line py-5">
          <div>
            <p className="font-bold text-bb-ink" id="uploads-label">Guest uploads</p>
            <p className="mt-0.5 text-sm text-bb-slate">
              {form.uploadsEnabled ? "Guests can share new photos." : "Paused: guests can view the album but not add to it."}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.uploadsEnabled}
            aria-labelledby="uploads-label"
            onClick={() => set("uploadsEnabled", !form.uploadsEnabled)}
            className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors ${form.uploadsEnabled ? "bg-bb-ink" : "bg-bb-soft"}`}
          >
            <span className={`inline-block size-6 rounded-full bg-white shadow transition-transform ${form.uploadsEnabled ? "translate-x-7" : "translate-x-1"}`} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={saving} className="inline-flex min-h-13 items-center gap-2 rounded-full bg-bb-ink px-8 font-bold text-white hover:bg-bb-deep disabled:opacity-60">
            {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {saving ? "Saving…" : "Save changes"}
          </button>
          {notice && (
            <p role={notice.tone === "error" ? "alert" : "status"} className={`text-sm font-bold ${notice.tone === "error" ? "text-[#8a2f25]" : "text-bb-slate"}`}>
              {notice.text}
            </p>
          )}
        </div>
      </form>

      <CoverImage event={event} />
    </div>
  );
}

function CoverImage({ event }: { event: WeddingEvent }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(event.coverImageUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function choose(file: File | undefined) {
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    try {
      const { full } = await preparePhoto(file);
      const path = `${storagePaths.coverPrefix(event.id)}${crypto.randomUUID()}.jpg`;
      // Allowed only for this event's organisers by the storage policy.
      const { error: uploadError } = await getBrowserSupabase()
        .storage.from(MEMORIES_BUCKET)
        .upload(path, full, { contentType: "image/jpeg", upsert: false });
      if (uploadError) throw new Error("The cover image didn't upload. Please try again.");
      const result = await setCoverImage(event.slug, path);
      if (!result.ok) throw new Error(result.error);
      setUrl(result.coverUrl);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "The cover image didn't upload.");
    } finally {
      setBusy(false);
    }
  }

  async function clear() {
    if (!window.confirm("Remove the cover image? The guest page will show the florals only.")) return;
    setBusy(true);
    setError(null);
    const result = await setCoverImage(event.slug, null);
    setBusy(false);
    if (!result.ok) return setError(result.error);
    setUrl(null);
    router.refresh();
  }

  return (
    <section aria-labelledby="cover-title">
      <h2 id="cover-title" className="font-wedding text-3xl font-medium">Cover image</h2>
      <p className="mt-2 text-sm text-bb-slate">Appears in an arched frame beside your welcome message. A portrait photo works best.</p>
      <div className="mt-5 max-w-xs overflow-hidden rounded-t-full border-8 border-white bg-bb-sky shadow-[0_20px_40px_-25px_rgb(37_54_74/0.5)]">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="Current cover image" className="aspect-[4/5] w-full object-cover" />
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center px-6 text-center font-wedding text-lg italic text-bb-slate">No cover image yet</div>
        )}
      </div>
      <input ref={fileInput} type="file" accept={ACCEPT_ATTRIBUTE} hidden onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={() => fileInput.current?.click()} disabled={busy} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-bb-soft bg-white px-5 font-bold text-bb-ink hover:border-bb-slate disabled:opacity-60">
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ImagePlus className="size-4" aria-hidden />}
          {url ? "Change cover" : "Upload cover"}
        </button>
        {url && (
          <button type="button" onClick={clear} disabled={busy} className="inline-flex min-h-12 items-center gap-2 rounded-full px-4 font-bold text-[#8a2f25] hover:bg-[#fdf1ef] disabled:opacity-60">
            <Trash2 className="size-4" aria-hidden /> Remove
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-bold text-[#8a2f25]">{error}</p>}
    </section>
  );
}
