"use client";

import { Check, Copy, Download } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { useRef, useState } from "react";
import { coupleNames } from "@/lib/events/format";
import type { WeddingEvent } from "@/lib/events/types";

const EXPORT_SIZE = 1200;

// The QR code printed on table cards and signage. It always encodes the
// public guest address (NEXT_PUBLIC_SITE_URL + slug), never the current host,
// so a code downloaded from a preview deployment still works on the day.
export function QrTab({ event, guestUrl }: { event: WeddingEvent; guestUrl: string }) {
  const exportRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  function downloadPng() {
    const source = exportRef.current;
    if (!source) return;
    // The library scales its canvas by the screen's pixel density; copy it
    // onto an exact EXPORT_SIZE canvas so every download is identical.
    const canvas = document.createElement("canvas");
    canvas.width = EXPORT_SIZE;
    canvas.height = EXPORT_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, 0, 0, EXPORT_SIZE, EXPORT_SIZE);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${event.slug}-qr-code.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, "image/png");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(guestUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the address is visible to copy by hand.
    }
  }

  return (
    <div className="grid items-start gap-10 md:grid-cols-[auto_minmax(0,1fr)] md:gap-14">
      <figure className="mx-auto w-full max-w-[20rem] bg-white p-6 text-center shadow-[0_30px_60px_-40px_rgb(37_54_74/0.6)]">
        <QRCodeCanvas value={guestUrl} size={512} level="M" marginSize={2} fgColor="#25364a" bgColor="#ffffff" style={{ width: "100%", height: "auto" }} title={`QR code for ${guestUrl}`} />
        <figcaption className="mt-4 font-wedding text-xl leading-tight text-bb-ink">{coupleNames(event)}</figcaption>
        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-bb-slate">Scan to share your memories</p>
      </figure>
      {/* Hidden high-resolution copy used for the PNG download. */}
      <QRCodeCanvas ref={exportRef} value={guestUrl} size={EXPORT_SIZE} level="M" marginSize={4} fgColor="#25364a" bgColor="#ffffff" className="hidden" aria-hidden />

      <div>
        <h2 className="font-wedding text-3xl font-medium">Your guest QR code</h2>
        <p className="mt-3 max-w-md text-bb-slate">
          Print it on table cards, the welcome board or the back of the programme. Guests scan it to open the invitation page and share their photos.
        </p>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-bb-slate">Guest link</p>
        <p className="mt-1 break-all font-bold text-bb-ink">{guestUrl}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={downloadPng} className="inline-flex min-h-13 items-center gap-2 rounded-full bg-bb-ink px-7 font-bold text-white hover:bg-bb-deep">
            <Download className="size-4" aria-hidden /> Download PNG
          </button>
          <button type="button" onClick={copy} className="inline-flex min-h-13 items-center gap-2 rounded-full border border-bb-soft bg-white px-6 font-bold text-bb-ink hover:border-bb-slate">
            {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
        <p className="mt-4 text-sm text-bb-slate">The PNG is {EXPORT_SIZE}×{EXPORT_SIZE} pixels, sharp enough to print up to about 10 cm wide.</p>
      </div>
    </div>
  );
}
