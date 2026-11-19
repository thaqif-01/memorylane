"use client";

import { Camera } from "lucide-react";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { Monogram } from "@/components/brand/monogram";
import { useHydrated } from "@/lib/demo-store";

// Sample previews for the three add-on cards, each set on the card's own soft
// colour with a sprig from the Botanical watercolor set. They are samples,
// labelled as such: names are the demo couple's, and the QR code opens the
// public demo event, never a customer's event.

const stationery = "font-[family-name:var(--font-cormorant)]";

function SampleTag({ color }: { color: string }) {
  return (
    <span className="absolute right-3 top-3 z-20 rounded-full bg-white/80 px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.18em]" style={{ color }}>
      Sample
    </span>
  );
}

/** A printed A7 table card. The QR code links to the demo event. */
function TableCard({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  return (
    <div className={`absolute aspect-[74/105] bg-[#FFFDF8] shadow-[0_1px_2px_rgb(0_0_0/0.06),0_18px_30px_-16px_rgb(40_50_38/0.45)] ${className}`}>
      <div className="absolute inset-[5%] flex flex-col items-center justify-between border border-[#C5AA85]/70 px-[6%] py-[8%] text-center">
        <div>
          <Monogram className="mx-auto h-[0.95rem] w-[1.15rem] text-[#440512]" />
          <p className={`${stationery} mt-1 whitespace-nowrap text-[0.66rem] italic leading-none text-[#440512]`}>Share your memories</p>
        </div>
        <div className="w-[60%] bg-white p-[3%]">
          {hydrated ? (
            <QRCodeSVG value={`${window.location.origin}/event/demo`} size={160} level="M" fgColor="#2B030C" bgColor="#FFFFFF" marginSize={2} className="block h-auto w-full" aria-hidden />
          ) : (
            <div className="aspect-square w-full" />
          )}
        </div>
        <p className="text-[0.4rem] font-semibold uppercase tracking-[0.2em] text-[#8A4A52]">Scan to share</p>
      </div>
    </div>
  );
}

/** Printed A7 QR cards on a sage table setting. */
export function QrCardsPreview() {
  return (
    <div
      role="img"
      aria-label="Sample preview: printed A7 QR cards standing on an event table beside a place setting"
      className="relative h-full w-full overflow-hidden"
      style={{ background: "repeating-linear-gradient(135deg, #DFE6D9 0 2px, #E4EADE 2px 5px)" }}
    >
      <SampleTag color="#3D493B" />
      {/* place setting: a dinner plate with a champagne rim */}
      <div aria-hidden className="absolute -left-[16%] top-[18%] aspect-square w-[46%] rounded-full bg-white shadow-[0_14px_30px_-18px_rgb(40_50_38/0.55)]">
        <div className="absolute inset-[10%] rounded-full border border-[#C5AA85]/80 bg-[#FBFAF6]" />
      </div>
      <div className="absolute inset-0 transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1">
        <TableCard className="left-[26%] top-[12%] w-[34%] -rotate-[7deg]" />
        <TableCard className="left-[52%] top-[8%] w-[35%] rotate-[4deg]" />
      </div>
      <Image src="/images/botanical/sage-garden/spray.webp" alt="" width={290} height={340} className="pointer-events-none absolute -bottom-5 -left-2 w-[24%] rotate-[200deg]" />
    </div>
  );
}

/** A matching stationery suite: invitation, upload page and the chosen colours. */
export function CustomDesignPreview() {
  return (
    <div role="img" aria-label="Sample preview: a custom invitation card with a matching upload page and colour swatches" className="relative h-full w-full overflow-hidden bg-[#EBD5D2]">
      <SampleTag color="#56343C" />
      <div className="absolute inset-0 transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]">
        {/* invitation card */}
        <div className="absolute left-[9%] top-[10%] h-[86%] w-[47%] -rotate-[4deg] bg-[#FFFBF8] shadow-[0_1px_2px_rgb(0_0_0/0.06),0_20px_34px_-18px_rgb(86_52_60/0.55)]">
          <div className="absolute inset-[5%] border border-[#D6A8A9]" />
          <Image src="/images/botanical/dusty-rose/cluster.webp" alt="" width={600} height={805} className="absolute -left-[6%] -top-[6%] w-[52%]" />
          <div className="absolute inset-x-0 top-[44%] text-center">
            <p className="text-[0.42rem] font-semibold uppercase tracking-[0.22em] text-[#8A6A70]">The wedding of</p>
            <p className={`${stationery} mt-1 text-[1.05rem] leading-[1.05] text-[#56343C]`}>
              Aisyah
              <br />
              <span className="text-[0.7rem] italic">and</span>
              <br />
              Daniel
            </p>
            <p className="mt-1.5 text-[0.42rem] font-semibold uppercase tracking-[0.18em] text-[#56343C]">24 · 10 · 2026</p>
          </div>
        </div>
        {/* matching upload page */}
        <div className="absolute right-[10%] top-[16%] h-[66%] w-[27%] rotate-[5deg] rounded-[0.9rem] bg-[#3a2228] p-[3px] shadow-[0_18px_30px_-18px_rgb(86_52_60/0.6)]">
          <div className="relative h-full overflow-hidden rounded-[0.75rem] bg-[#FBF3F1] px-2 pt-6 text-center">
            <Image src="/images/botanical/dusty-rose/spray.webp" alt="" width={290} height={340} className="absolute -right-2 -top-2 w-[44%]" />
            <p className={`${stationery} text-[0.78rem] leading-tight text-[#56343C]`}>Share your memory</p>
            <div className="mx-auto mt-2 flex h-9 w-full items-center justify-center border border-dashed border-[#D6A8A9] text-[#A77D7D]">
              <Camera className="size-3" strokeWidth={1.5} aria-hidden />
            </div>
            <div className="mx-auto mt-2 h-3 w-full bg-[#56343C]" />
          </div>
        </div>
        {/* chosen colours and type */}
        <div className="absolute bottom-[7%] right-[8%] flex items-center gap-1.5 rounded-full bg-white/75 px-2.5 py-1.5">
          {["#F3E5E3", "#D6A8A9", "#A77D7D", "#56343C"].map((c) => (
            <span key={c} className="size-3.5 rounded-full border border-black/10" style={{ background: c }} />
          ))}
          <span className={`${stationery} ml-1 text-[0.85rem] leading-none text-[#56343C]`}>Aa</span>
        </div>
      </div>
    </div>
  );
}

/** A phone showing the digital invitation with its RSVP buttons. */
export function InvitationRsvpPreview() {
  return (
    <div role="img" aria-label="Sample preview: a digital invitation with RSVP buttons on a phone" className="relative h-full w-full overflow-hidden bg-[#E4DCEE]">
      <SampleTag color="#463A57" />
      <Image src="/images/botanical/lavender-bloom/posy.webp" alt="" width={520} height={535} className="pointer-events-none absolute -bottom-8 -left-6 w-[38%] -scale-x-100 opacity-90" />
      <div className="absolute left-1/2 top-[9%] w-[40%] -translate-x-1/2 transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1.5">
        <div className="rounded-[1.6rem] bg-[#231d2c] p-[5px] shadow-[0_24px_40px_-20px_rgb(70_58_87/0.7)]">
          <div className="relative overflow-hidden rounded-[1.3rem] bg-[#FBF9FD] px-3 pb-5 pt-7 text-center">
            <span aria-hidden className="absolute left-1/2 top-1.5 h-1.5 w-10 -translate-x-1/2 rounded-full bg-[#231d2c]" />
            <Image src="/images/botanical/lavender-bloom/spray.webp" alt="" width={290} height={340} className="absolute -right-1 -top-1 w-[38%]" />
            <p className="text-[0.45rem] font-semibold uppercase tracking-[0.22em] text-[#7A6A93]">You&apos;re invited</p>
            <p className={`${stationery} mt-1 text-[1.05rem] leading-tight text-[#463A57]`}>Aisyah &amp; Daniel</p>
            <p className="mt-1 text-[0.5rem] leading-snug text-[#5E5470]">
              Sat, 24 Oct 2026 · 7:30 pm
              <br />
              Laman Seri Garden Hall
            </p>
            <p className="mt-3 text-[0.5rem] font-semibold text-[#463A57]">Will you attend?</p>
            <div className="mt-1.5 grid grid-cols-2 gap-1 text-[0.48rem] font-semibold">
              <span className="rounded-sm bg-[#463A57] py-1.5 text-white">Joyfully accept</span>
              <span className="rounded-sm border border-[#C5B6D8] py-1.5 text-[#463A57]">Decline</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between rounded-sm border border-[#E1D9EC] px-2 py-1.5 text-[0.48rem] text-[#5E5470]">
              Guests with you <span className="font-semibold text-[#463A57]">2</span>
            </div>
            <div className="mt-2 h-4 rounded-sm bg-[#C5B6D8]/60" />
          </div>
        </div>
      </div>
    </div>
  );
}
