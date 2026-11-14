"use client";

import { Check, ExternalLink, RotateCcw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { COVER_OPTIONS, coverImages } from "@/lib/image-assets";
import { InvitationPhonePreview } from "@/components/event/invitation-preview-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { demoActions, useDemoState } from "@/lib/demo-store";
import { DEMO_EVENT } from "@/lib/mock-data";
import { PalettePicker } from "@/components/event/palette-picker";
import { EVENT_COPY, EVENT_TEMPLATES, resolveDesign, type TemplateId } from "@/lib/event-design";
import type { EventCategory, EventDetails } from "@/lib/types";
import { Feedback, PageHeader, Panel, StatusPill } from "./admin-ui";

type Draft = Pick<EventDetails, "hosts" | "name" | "welcomeMessage" | "category" | "templateId" | "paletteId" | "date" | "venue" | "coverImage">;

const HOSTS_LIMIT = 60;
const NAME_LIMIT = 80;
const WELCOME_LIMIT = 240;

const toDraft = (e: EventDetails): Draft => ({
  hosts: e.hosts,
  name: e.name,
  welcomeMessage: e.welcomeMessage,
  category: e.category,
  templateId: e.templateId,
  paletteId: e.paletteId,
  date: e.date,
  venue: e.venue,
  coverImage: e.coverImage,
});

const inputClass =
  "mt-2 w-full rounded-md border border-line bg-card px-4 text-base text-burgundy focus:border-rosewood focus:outline-none focus:ring-2 focus:ring-rosewood/25";

export function EventDetailsPanel() {
  const { event } = useDemoState();
  // The dashboard only renders after hydration, so this starts from saved data.
  const [draft, setDraft] = useState<Draft>(() => toDraft(event));
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});
  const [saved, setSaved] = useState(false);
  const ids = { hosts: useId(), name: useId(), welcome: useId(), date: useId(), venue: useId() };
  const hostsLabel = draft.category === "wedding" ? "Couple names" : "Hosted by";

  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(event));

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    setSaved(false);
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!draft.hosts.trim()) next.hosts = draft.category === "wedding" ? "Add the couple's names." : "Add who is hosting.";
    if (draft.hosts.length > HOSTS_LIMIT) next.hosts = `Keep this under ${HOSTS_LIMIT} characters.`;
    if (!draft.name.trim()) next.name = "Your event needs a title.";
    if (draft.name.length > NAME_LIMIT) next.name = `Keep the name under ${NAME_LIMIT} characters.`;
    if (!draft.welcomeMessage.trim()) next.welcomeMessage = "Add a short welcome for your guests.";
    if (draft.welcomeMessage.length > WELCOME_LIMIT) next.welcomeMessage = `Keep the welcome under ${WELCOME_LIMIT} characters.`;
    if (!draft.date) next.date = "Choose the event date.";
    if (!draft.venue.trim()) next.venue = "Add a venue.";
    setErrors(next);
    if (Object.keys(next).length) return;

    demoActions.updateEvent({
      ...draft,
      hosts: draft.hosts.trim(),
      name: draft.name.trim(),
      welcomeMessage: draft.welcomeMessage.trim(),
      venue: draft.venue.trim(),
    });
    setSaved(true);
  }

  function restoreDefaults() {
    setDraft(toDraft(DEMO_EVENT));
    setErrors({});
    setSaved(false);
  }

  const design = resolveDesign(draft.templateId, draft.paletteId);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Event management"
        title="Event Details"
        actions={
          <ButtonLink href="/event/demo" target="_blank" variant="secondary">
            View guest page <ExternalLink className="size-4" aria-hidden />
          </ButtonLink>
        }
      >
        Changes you save appear on the guest invitation, upload page and album straight away.
      </PageHeader>

      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-[1.25fr_1fr]">
        <div className="space-y-6">
          <Panel title="Guest submissions">
            <div className="space-y-4">
              <StatusPill open={event.submissionsOpen} />
              <Switch
                id="event-submissions"
                label="Accept new memories"
                description="Applies immediately. When closed, guests can still view the album but can't upload."
                checked={event.submissionsOpen}
                onChange={(open) => demoActions.updateEvent({ submissionsOpen: open })}
              />
            </div>
          </Panel>

          <Panel title="Invitation">
            <form onSubmit={onSubmit} noValidate className="space-y-6">
              <Field id={ids.hosts} label={hostsLabel} error={errors.hosts} counter={`${draft.hosts.length}/${HOSTS_LIMIT}`}>
                <input id={ids.hosts} value={draft.hosts} onChange={(e) => set("hosts", e.target.value)} className={`${inputClass} h-12`} aria-invalid={Boolean(errors.hosts)} />
              </Field>

              <Field id={ids.name} label="Event title" error={errors.name} counter={`${draft.name.length}/${NAME_LIMIT}`}>
                <input id={ids.name} value={draft.name} onChange={(e) => set("name", e.target.value)} className={`${inputClass} h-12`} aria-invalid={Boolean(errors.name)} />
              </Field>

              <Field id={ids.welcome} label="Welcome message" error={errors.welcomeMessage} counter={`${draft.welcomeMessage.length}/${WELCOME_LIMIT}`}>
                <textarea
                  id={ids.welcome}
                  rows={3}
                  value={draft.welcomeMessage}
                  onChange={(e) => set("welcomeMessage", e.target.value)}
                  className={`${inputClass} resize-none py-3 leading-relaxed`}
                  aria-invalid={Boolean(errors.welcomeMessage)}
                />
              </Field>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field id={ids.date} label="Date" error={errors.date}>
                  <input id={ids.date} type="date" value={draft.date} onChange={(e) => set("date", e.target.value)} className={`${inputClass} h-12`} />
                </Field>
                <Field id={ids.venue} label="Venue" error={errors.venue}>
                  <input id={ids.venue} value={draft.venue} onChange={(e) => set("venue", e.target.value)} className={`${inputClass} h-12`} />
                </Field>
              </div>

              <fieldset>
                <legend className="font-bold text-burgundy">Cover image</legend>
                <p className="mt-1 text-sm text-muted">Placeholder covers for now. Your own photos can replace them later.</p>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {COVER_OPTIONS.map((option) => {
                    const cover = coverImages[option.key];
                    const active = draft.coverImage.src === cover.src;
                    return (
                      <label key={option.key} className="cursor-pointer">
                        <input
                          type="radio"
                          name="cover"
                          checked={active}
                          onChange={() => set("coverImage", cover)}
                          className="peer sr-only"
                        />
                        <span
                          className={`relative block aspect-[16/9] overflow-hidden rounded-lg border-2 bg-champagne peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-rosewood ${
                            active ? "border-rosewood" : "border-transparent hover:border-line"
                          }`}
                        >
                          <Image src={cover.src} alt="" fill sizes="160px" className="object-cover" />
                        </span>
                        <span className={`mt-1.5 block text-sm ${active ? "font-bold text-burgundy" : "text-muted"}`}>
                          {option.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="font-bold text-burgundy">Event type</legend>
                <p className="mt-1 text-sm text-muted">Changes the wording above your names or title. Any template suits any event.</p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(Object.keys(EVENT_COPY) as EventCategory[]).map((category) => {
                    const active = draft.category === category;
                    return (
                      <label
                        key={category}
                        className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors ${
                          active ? "border-rosewood bg-card font-bold text-burgundy ring-1 ring-rosewood" : "border-line bg-card/60 text-ink hover:border-burgundy/30"
                        }`}
                      >
                        <input type="radio" name="category" value={category} checked={active} onChange={() => set("category", category)} className="accent-burgundy" />
                        {EVENT_COPY[category].label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="font-bold text-burgundy">Template</legend>
                <p className="mt-1 text-sm text-muted">Sets the look of the invitation, upload page and gallery.</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {EVENT_TEMPLATES.map((template) => {
                    const active = design.template.id === template.id;
                    return (
                      <label
                        key={template.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-md border p-3.5 transition-colors ${
                          active ? "border-rosewood bg-card ring-1 ring-rosewood" : "border-line bg-card/60 hover:border-burgundy/30"
                        }`}
                      >
                        <input
                          type="radio"
                          name="template"
                          value={template.id}
                          checked={active}
                          onChange={() => {
                            set("templateId", template.id as TemplateId);
                            set("paletteId", template.palettes[0].id);
                          }}
                          className="mt-1 accent-burgundy"
                        />
                        <span>
                          <span className="block font-bold text-burgundy">{template.name}</span>
                          <span className="mt-0.5 block text-sm leading-snug text-muted">{template.elements.slice(0, 2).join(", ")}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <PalettePicker
                template={design.template}
                value={design.palette.id}
                onChange={(id) => set("paletteId", id)}
                legend={`${design.template.name} color palette`}
                name="dashboard-palette"
              />

              {saved && !dirty && (
                <Feedback tone="success">
                  Saved. <Link href="/event/demo" target="_blank" className="underline">Open the guest page</Link> to see your changes.
                </Feedback>
              )}

              <div className="flex flex-wrap items-center gap-2 border-t border-line pt-5">
                <Button type="submit" disabled={!dirty}>
                  <Check className="size-4" aria-hidden /> Save changes
                </Button>
                <Button variant="ghost" disabled={!dirty} onClick={() => { setDraft(toDraft(event)); setErrors({}); }}>
                  Discard
                </Button>
                <Button variant="ghost" className="sm:ml-auto" onClick={restoreDefaults}>
                  <RotateCcw className="size-4" aria-hidden /> Restore demo text
                </Button>
              </div>
            </form>
          </Panel>
        </div>

        <div className="xl:sticky xl:top-10 xl:self-start">
          <Panel title="Live preview" description={dirty ? "Showing unsaved changes." : "Matches the guest page."}>
            <InvitationPhonePreview
              templateId={design.template.id}
              paletteId={design.palette.id}
              category={draft.category}
              content={{ ...draft, cover: draft.coverImage }}
            />
            <p className="mt-3 text-sm text-muted">
              {design.template.name} · {design.palette.name}. Once saved, the invitation, upload page and gallery all use it.
            </p>
            <Link
              href={`/themes/${design.template.id}?palette=${design.palette.id}`}
              target="_blank"
              className="mt-2 inline-flex items-center gap-1 text-sm text-rosewood hover:underline"
            >
              Full {design.template.name} template preview <ExternalLink className="size-3.5" aria-hidden />
            </Link>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Field({ id, label, error, counter, children }: { id: string; label: string; error?: string; counter?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="font-bold text-burgundy">
          {label}
        </label>
        {counter && <span className="text-sm text-muted">{counter}</span>}
      </div>
      {children}
      {error && (
        <p role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
