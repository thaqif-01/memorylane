"use client";

import { Eye, KeyRound, Lock, RefreshCw, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/ui/demo-badge";
import { Modal } from "@/components/ui/modal";
import { Switch } from "@/components/ui/switch";
import { demoActions, useDemoState } from "@/lib/demo-store";
import type { GalleryVisibility } from "@/lib/types";
import { Feedback, PageHeader, Panel } from "./admin-ui";

const VISIBILITY_OPTIONS: { value: GalleryVisibility; title: string; body: string; icon: typeof Eye }[] = [
  { value: "link", title: "Anyone with the link", body: "Guests open the album straight from the QR code.", icon: Eye },
  { value: "access-code", title: "Guests with an access code", body: "Guests enter a short code before viewing.", icon: KeyRound },
  { value: "private", title: "Only organisers", body: "The album is hidden from guests; uploads still work.", icon: Lock },
];

// Avoids look-alike characters (0/O, 1/I) so codes are easy to read aloud.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

export function SettingsPanel() {
  const { settings } = useDemoState();
  const [confirmReset, setConfirmReset] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function update(patch: Parameters<typeof demoActions.updateSettings>[0], note = "Setting saved for this demo.") {
    demoActions.updateSettings(patch);
    setMessage(note);
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Preferences" title="Settings">
        Control who can see the album and how guests take part.
      </PageHeader>

      <DemoNotice>
        These are visual demo settings. They are saved in this browser to show how the controls would work, but they
        don&apos;t enforce any real privacy or security in this prototype.
      </DemoNotice>

      {message && <Feedback tone="success">{message}</Feedback>}

      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-2">
        <Panel title="Gallery visibility" description="Who can browse the shared album.">
          <fieldset>
            <legend className="sr-only">Gallery visibility</legend>
            <div className="space-y-2">
              {VISIBILITY_OPTIONS.map((option) => {
                const active = settings.visibility === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors ${
                      active ? "border-rosewood bg-card ring-1 ring-rosewood" : "border-line bg-card/60 hover:border-burgundy/30"
                    }`}
                  >
                    <input
                      type="radio"
                      name="visibility"
                      checked={active}
                      onChange={() => update({ visibility: option.value })}
                      className="mt-1 accent-burgundy"
                    />
                    <option.icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
                    <span>
                      <span className="block font-bold text-burgundy">{option.title}</span>
                      <span className="mt-0.5 block text-sm text-muted">{option.body}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </Panel>

        <Panel title="Access code" description="Shared with guests when the album uses an access code.">
          <div className="space-y-4">
            <label className="block">
              <span className="font-bold text-burgundy">Code</span>
              <input
                value={settings.accessCode}
                onChange={(e) =>
                  update({ accessCode: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12) })
                }
                disabled={settings.visibility !== "access-code"}
                className="mt-2 h-12 w-full rounded-md border border-line bg-card px-4 font-mono text-lg tracking-[0.2em] text-burgundy focus:border-rosewood focus:outline-none focus:ring-2 focus:ring-rosewood/25 disabled:bg-paper disabled:text-muted"
              />
            </label>
            <Button
              variant="secondary"
              size="sm"
              disabled={settings.visibility !== "access-code"}
              onClick={() => update({ accessCode: generateCode() }, "New access code generated.")}
            >
              <RefreshCw className="size-4" aria-hidden /> Generate new code
            </Button>
            <p className="text-sm text-muted">
              {settings.visibility === "access-code"
                ? "In a real event, guests would be asked for this code. The demo album doesn't check it."
                : "Choose “Guests with an access code” to edit the code."}
            </p>
          </div>
        </Panel>

        <Panel title="Guest participation">
          <div className="space-y-6">
            <Switch
              id="require-approval"
              label="Review photos before they appear"
              description="New uploads wait for your approval. (Demo only: uploads still appear immediately.)"
              checked={settings.requireApproval}
              onChange={(v) => update({ requireApproval: v })}
            />
            <div>
              <p className="font-semibold text-ink">Photo downloads</p>
              <p className="mt-1 text-sm text-muted">
                Only organisers can download original photos, from Memories or the Overview. Guests can view the shared
                album but never download from it.
              </p>
            </div>
          </div>
        </Panel>

        <Panel title="Demo data">
          <p className="text-sm text-muted">
            Restore the original sample event, memories and settings. Photos you added in this browser will be removed.
          </p>
          <Button variant="secondary" className="mt-4" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="size-4" aria-hidden /> Reset demo data
          </Button>
        </Panel>
      </div>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset the demo?" size="sm">
        <div className="p-5">
          <p className="text-sm leading-relaxed text-ink">
            This restores the sample wedding, all sixteen sample memories and default settings. Any memories you
            uploaded, edits and hearts will be cleared from this browser.
          </p>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                demoActions.resetDemo();
                setConfirmReset(false);
                setMessage("Demo data restored to the original sample event.");
              }}
            >
              Reset demo data
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
