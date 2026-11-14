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

/** Illustration of a vintage telephone on a guestbook table. */
export function PhoneGuestbookIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 240" role="img" aria-label="Illustration: a vintage telephone on a guestbook table with a small sign" className={className}>
      <rect width="320" height="240" fill="#f3e3da" />
      {/* wall panelling */}
      <rect x="0" y="0" width="320" height="150" fill="#efe2cd" />
      {[40, 120, 200, 280].map((x) => (
        <rect key={x} x={x - 30} y="18" width="60" height="110" fill="none" stroke="#e2d0b8" strokeWidth="2" />
      ))}
      {/* table and cloth */}
      <rect x="40" y="150" width="240" height="10" rx="2" fill="#8a4a52" />
      <path d="M48 160h224l-10 70H58z" fill="#fff9f0" stroke="#e2d0b8" strokeWidth="2" />
      <path d="M58 230l6-70M100 230l2-70M142 230v-70M178 230v-70M220 230l-2-70M262 230l-6-70" stroke="#efe2cd" strokeWidth="2" />
      {/* vase of flowers */}
      <path d="M232 150c-6-14-4-26 4-30h12c8 4 10 16 4 30z" fill="#c5aa85" />
      <path d="M240 120c-4-16-14-24-24-26M244 120c0-18 4-30 12-36M240 120c6-12 16-18 28-18" stroke="#5c675f" strokeWidth="2" fill="none" />
      <circle cx="214" cy="92" r="9" fill="#d6a8a9" />
      <circle cx="257" cy="80" r="10" fill="#f7eddd" stroke="#d6a8a9" strokeWidth="2" />
      <circle cx="270" cy="100" r="8" fill="#d6a8a9" />
      {/* sign card */}
      <path d="M70 150l6-44h52l6 44z" fill="#fff9f0" stroke="#c5aa85" strokeWidth="2" />
      <text x="102" y="124" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="10" fill="#570d13">Leave us</text>
      <text x="102" y="137" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="10" fill="#570d13">a message</text>
      {/* telephone body */}
      <path d="M150 150c0-22 8-36 34-36s34 14 34 36z" fill="#570d13" />
      <rect x="146" y="146" width="76" height="8" rx="3" fill="#440512" />
      <circle cx="184" cy="134" r="14" fill="#f7eddd" />
      <circle cx="184" cy="134" r="4" fill="#c5aa85" />
      {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((r) => (
        <circle key={r} cx={184 + 9.5 * Math.cos((r * Math.PI) / 180)} cy={134 + 9.5 * Math.sin((r * Math.PI) / 180)} r="1.6" fill="#8a4a52" />
      ))}
      {/* cradle and handset */}
      <rect x="160" y="108" width="6" height="10" fill="#440512" />
      <rect x="202" y="108" width="6" height="10" fill="#440512" />
      <path d="M150 104c4-10 64-10 68 0l-4 6c-6-6-54-6-60 0z" fill="#570d13" />
      <rect x="146" y="98" width="16" height="12" rx="5" fill="#570d13" />
      <rect x="206" y="98" width="16" height="12" rx="5" fill="#570d13" />
      {/* coiled cord */}
      <path d="M150 150c-10 6-14 12-8 18s14 2 10 8-12 4-8 10 12 2 10 8" fill="none" stroke="#440512" strokeWidth="2.5" />
      {/* sound marks */}
      <path d="M232 98q8 6 0 12M240 92q12 12 0 24" stroke="#c5aa85" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** A small, static RSVP invitation card. */
export function RsvpPreview({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`mx-auto w-full max-w-[15rem] border border-champagne bg-cream px-5 py-5 text-center shadow-soft ${className}`}>
      <Monogram className="mx-auto h-7 w-[2.1rem] text-burgundy" />
      <p className="mt-2 text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-rosewood">You&apos;re invited</p>
      <p className="mt-1 font-serif text-[1.2rem] leading-tight text-burgundy">Aisyah &amp; Daniel</p>
      <p className="mt-1 text-[0.7rem] text-muted">Sat, 24 Oct · 7:30 pm · Garden Hall</p>
      <div className="mt-3 grid grid-cols-2 gap-1.5 text-[0.65rem] font-semibold">
        <span className="bg-burgundy py-1.5 text-ivory">Joyfully accept</span>
        <span className="border border-line bg-card py-1.5 text-ink">Can&apos;t make it</span>
      </div>
      <div className="mt-2 flex items-center justify-between border border-line bg-card px-2 py-1.5 text-[0.65rem] text-muted">
        Guests with you <span className="font-semibold text-ink">2</span>
      </div>
      <div className="mt-1.5 border border-line bg-card px-2 py-1.5 text-left text-[0.65rem] text-muted">Dietary needs (optional)</div>
    </div>
  );
}
