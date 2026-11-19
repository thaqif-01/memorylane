"use client";

import { QRCodeSVG } from "qrcode.react";
import { Monogram } from "@/components/brand/monogram";
import { QR_CARDS } from "@/lib/add-ons";
import { useHydrated } from "@/lib/demo-store";

// Visual previews for the add-on services. Everything here is illustrative:
// QR codes point to the existing sample event and are labelled as samples.

/**
 * A printed A7 QR card in Evermory branding. The QR code is a real, scannable
 * link to the sample event (/event/demo), never to a customer event, and sits
 * on plain white with a full quiet zone and nothing drawn over it.
 */
export function QrCardPreview({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  return (
    <figure className={`mx-auto ${className}`}>
      <div className="relative mx-auto flex aspect-[74/105] w-[9.5rem] flex-col items-center border border-champagne bg-cream px-3 py-3.5 text-center shadow-soft">
        <div aria-hidden className="pointer-events-none absolute inset-1.5 border border-champagne/60" />
        <Monogram className="h-6 w-[1.8rem] text-burgundy" />
        <p className="mt-1.5 font-serif text-[0.8rem] italic leading-tight text-burgundy">Share your memories</p>
        <div className="mt-2 w-[6.4rem] bg-white p-1.5">
          <div className="aspect-square">
            {hydrated ? (
              <QRCodeSVG
                value={`${window.location.origin}/event/demo`}
                size={256}
                level="M"
                fgColor="#2B030C"
                bgColor="#FFFFFF"
                marginSize={4}
                title="Sample QR code linking to the Evermory demo event"
                className="h-full w-full"
              />
            ) : (
              <div className="h-full w-full bg-white" />
            )}
          </div>
        </div>
        <p className="mt-auto text-[0.5rem] font-semibold uppercase tracking-[0.18em] text-rosewood">Scan to share</p>
      </div>
      <figcaption className="mt-2 text-center text-xs text-muted">
        Sample QR code · {QR_CARDS.size}, {QR_CARDS.dimensions}
      </figcaption>
    </figure>
  );
}
