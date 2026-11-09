"use client";

import { Check, Copy, Download, ExternalLink } from "lucide-react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { useRef, useState } from "react";
import { EvermoryEmblem } from "@/components/layout/logo";
import { Button, ButtonLink } from "@/components/ui/button";
import { DemoNotice } from "@/components/ui/demo-badge";
import { useDemoState } from "@/lib/demo-store";
import { downloadBlob, slugify } from "@/lib/download";
import { formatEventDate } from "@/lib/format";
import { Feedback, PageHeader, Panel } from "./admin-ui";

const COLOURS = [
  { name: "Burgundy", value: "#570D13" },
  { name: "Rosewood", value: "#8A4A52" },
  { name: "Black", value: "#111111" },
];

const SIZES = [512, 1024, 2048];

export function QrPanel() {
  const { event } = useDemoState();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [colour, setColour] = useState(COLOURS[0].value);
  const [size, setSize] = useState(1024);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; message: string } | null>(null);

  // The dashboard renders only in the browser, so window is available here.
  const url = `${window.location.origin}/event/demo`;

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) {
      setFeedback({ tone: "error", message: "The QR code isn't ready yet. Please try again." });
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        setFeedback({ tone: "error", message: "Your browser couldn't create the image. Please try again." });
        return;
      }
      downloadBlob(blob, `evermory-qr-${slugify(event.name) || "event"}-${size}px.png`);
      setFeedback({ tone: "success", message: `QR code saved as a ${size}×${size} PNG.` });
    }, "image/png");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFeedback({ tone: "error", message: "Couldn't copy automatically. Select the link and copy it manually." });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Share with guests" title="QR Code">
        Print it on table cards, welcome signs or the back of the menu. Guests scan it and land on your invitation.
      </PageHeader>

      <div className="grid gap-6 [&>*]:min-w-0 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <Panel title="Preview">
          {/* Table-card style preview */}
          <div className="mx-auto max-w-sm rounded-lg border border-line bg-card px-6 py-8 text-center shadow-soft">
            <EvermoryEmblem className="mx-auto size-9 text-rosewood" />
            <p className="mt-4 font-serif text-lg italic text-rosewood">Share your memories</p>
            <p className="mt-2 font-serif text-2xl leading-tight text-burgundy">{event.name}</p>
            <p className="mt-1 text-sm text-muted">{formatEventDate(event.date)}</p>
            <div className="mx-auto mt-6 w-full max-w-60 rounded-md border border-line p-3">
              <QRCodeSVG value={url} size={512} level="M" fgColor={colour} bgColor="#FFFFFF" marginSize={1} title={`QR code linking to ${url}`} className="h-auto w-full" />
            </div>
            <p className="mt-5 text-sm text-ink">Scan with your phone camera</p>
            <p className="mt-1 break-all text-sm text-muted">{url.replace(/^https?:\/\//, "")}</p>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="Download">
            <div className="space-y-6">
              <fieldset>
                <legend className="font-bold text-burgundy">Colour</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {COLOURS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      aria-pressed={colour === c.value}
                      onClick={() => setColour(c.value)}
                      className={`inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-sm ${
                        colour === c.value ? "border-rosewood bg-card ring-1 ring-rosewood" : "border-line bg-card/60 hover:border-burgundy/30"
                      }`}
                    >
                      <span className="size-4 rounded-full" style={{ background: c.value }} aria-hidden />
                      {c.name}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="font-bold text-burgundy">Image size</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={size === s}
                      onClick={() => setSize(s)}
                      className={`h-11 rounded-lg border px-4 text-sm ${
                        size === s ? "border-rosewood bg-card ring-1 ring-rosewood" : "border-line bg-card/60 hover:border-burgundy/30"
                      }`}
                    >
                      {s} px
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-sm text-muted">1024 px prints sharply up to about 9 cm wide.</p>
              </fieldset>
              <Button onClick={download}>
                <Download className="size-4" aria-hidden /> Download QR image
              </Button>
              {feedback && <Feedback tone={feedback.tone}>{feedback.message}</Feedback>}
            </div>
            {/* Off-screen canvas at the chosen export size. */}
            <div className="hidden" aria-hidden>
              <QRCodeCanvas ref={canvasRef} value={url} size={size} level="M" fgColor={colour} bgColor="#FFFFFF" marginSize={4} />
            </div>
          </Panel>

          <Panel title="Event link">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                readOnly
                value={url}
                aria-label="Guest invitation link"
                onFocus={(e) => e.currentTarget.select()}
                className="h-11 min-w-0 flex-1 rounded-lg border border-line bg-card px-4 text-sm text-ink"
              />
              <Button variant="secondary" onClick={copy}>
                {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                {copied ? "Copied" : "Copy link"}
              </Button>
              <ButtonLink href="/event/demo" target="_blank" variant="ghost">
                Open <ExternalLink className="size-4" aria-hidden />
              </ButtonLink>
            </div>
            <DemoNotice className="mt-5">
              In this prototype the QR code points to the sample event on whichever address you&apos;re viewing the
              demo from. A real event would get its own short link.
            </DemoNotice>
          </Panel>
        </div>
      </div>
    </div>
  );
}
