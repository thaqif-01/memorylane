"use client";

import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { LivePhone } from "@/components/event/live-phone";
import { GalleryPagePreview, InvitationPagePreview, UploadPagePreview } from "@/components/event/template-pages";
import { ThemeScope } from "@/components/event/theme-scope";
import { getSampleEvent } from "@/lib/event-design";
import { useHydrated } from "@/lib/demo-store";

// Sample visuals for the Physical QR Cards and Custom Design add-ons (the
// Digital Invitation has its own interactive demo, invitation-demo.tsx).
// Both are labelled as samples: names are the demo couple's, and the QR code
// opens the public demo event, never a customer's event.

const stationery = "font-[family-name:var(--font-cormorant)]";
const script = "font-[family-name:var(--font-pinyon)]";
const wedding = getSampleEvent("wedding")!;

function SampleTag({ color }: { color: string }) {
  return (
    <span className="absolute left-4 top-4 z-20 rounded-full bg-white/85 px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.14em]" style={{ color }}>
      Sample
    </span>
  );
}

/**
 * A printed A7 table card (74 × 105 mm): watercolor florals at the top, the
 * couple's names in calligraphy, a scannable QR code on a white panel and a
 * short instruction. The QR code links to the demo event.
 */
function TableCard({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  const hydrated = useHydrated();
  return (
    <div className={`@container absolute aspect-[74/105] overflow-hidden bg-[#FFFDF8] ${className}`} style={style}>
      {/* deckled paper edge and a fine gold double rule */}
      <div className="absolute inset-[4.5%] border border-[#C2A878]/80" />
      <div className="absolute inset-[6.5%] border border-[#C2A878]/40" />
      <Image src="/images/botanical/sage-garden/cluster.webp" alt="" width={600} height={805} sizes="120px" className="pointer-events-none absolute -left-[9%] -top-[7%] w-[50%]" />
      <Image src="/images/botanical/sage-garden/spray.webp" alt="" width={290} height={340} sizes="70px" className="pointer-events-none absolute -right-[4%] -top-[3%] w-[28%] -scale-x-100" />
      <div className="absolute inset-x-[10%] bottom-[11%] top-[28%] flex flex-col items-center text-center">
        <p className={`${script} text-[11.5cqw] leading-none text-[#3D493B]`}>{wedding.hosts}</p>
        <p className={`${stationery} mt-[3%] text-[5.4cqw] font-semibold uppercase tracking-[0.16em] text-[#526150]`}>12 · 06 · 2027</p>
        <div className="mt-[5%] w-[54%] bg-white p-[3%] shadow-[0_0_0_1px_rgb(194_168_120/0.35)]">
          {hydrated ? (
            <QRCodeSVG value={`${window.location.origin}/event/demo`} size={200} level="M" fgColor="#26301F" bgColor="#FFFFFF" marginSize={2} className="block h-auto w-full" aria-hidden />
          ) : (
            <div className="aspect-square w-full" />
          )}
        </div>
        <p className={`${stationery} mt-[6%] text-[7.6cqw] italic leading-tight text-[#3D493B]`}>Share your photos &amp; wishes</p>
        <p className="mt-[2%] text-[4cqw] font-semibold uppercase tracking-[0.14em] text-[#526150]">Scan with your camera</p>
      </div>
    </div>
  );
}

/** Printed A7 QR cards on a sage linen table setting. */
export function QrCardsPreview() {
  return (
    <div
      role="img"
      aria-label="Sample: two printed A7 QR cards with watercolor florals, the couple's names and a QR code, standing on a sage table setting"
      className="relative h-full w-full overflow-hidden"
      style={{ background: "radial-gradient(120% 90% at 70% 20%, #EEF2EA 0%, #DCE4D5 70%), repeating-linear-gradient(90deg, rgb(255 255 255 / 0.12) 0 1px, transparent 1px 4px)" }}
    >
      <SampleTag color="#3D493B" />
      {/* place setting: a plate with a champagne rim and a sprig of eucalyptus */}
      <div aria-hidden className="absolute -right-[16%] -bottom-[34%] aspect-square w-[48%] rounded-full bg-white shadow-[0_18px_40px_-20px_rgb(40_50_38/0.55)]">
        <div className="absolute inset-[9%] rounded-full border border-[#C2A878]/70 bg-[#FBFAF6]" />
      </div>
      <Image src="/images/botanical/sage-garden/posy.webp" alt="" width={520} height={535} sizes="200px" className="pointer-events-none absolute -bottom-[10%] -left-[8%] w-[34%] rotate-[160deg] opacity-95" />
      <div className="absolute inset-0 transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1">
        <TableCard
          className="left-[7%] top-[15%] w-[38%] -rotate-[5deg]"
          style={{ boxShadow: "0 1px 2px rgb(0 0 0 / 0.08), 0 24px 36px -18px rgb(40 50 38 / 0.5)" }}
        />
        <TableCard
          className="left-[50%] top-[9%] w-[40%] rotate-[4deg]"
          style={{ boxShadow: "0 1px 2px rgb(0 0 0 / 0.08), 0 28px 40px -18px rgb(40 50 38 / 0.55)" }}
        />
      </div>
      <p className="absolute bottom-4 right-4 z-20 rounded-full bg-white/85 px-3 py-1 text-[0.75rem] font-semibold text-[#3D493B]">A7 · 74 × 105 mm</p>
    </div>
  );
}

/** One custom design across the invitation, upload page and gallery. */
export function CustomDesignPreview() {
  const sample = getSampleEvent("wedding")!;
  return (
    <div role="img" aria-label="Sample: one custom design shown on the invitation, upload page and shared gallery" className="relative h-full w-full overflow-hidden bg-[#EBD5D2]">
      <SampleTag color="#56343C" />
      <ThemeScope templateId="botanical" paletteId="botanical-dusty-rose" className="!bg-transparent absolute inset-0">
        <div className="absolute inset-x-0 top-[13%] flex origin-top scale-[0.72] justify-center transition-transform duration-500 ease-out min-[30rem]:scale-90 sm:top-[12%] sm:scale-100 motion-safe:group-hover:-translate-y-1">
          <LivePhone width={150} label="Custom design: upload page" className="relative z-0 -mr-10 mt-8 -rotate-[6deg]">
            <UploadPagePreview templateId="botanical" sample={sample} frame />
          </LivePhone>
          <LivePhone width={176} label="Custom design: invitation page" className="relative z-10">
            <InvitationPagePreview templateId="botanical" sample={sample} frame />
          </LivePhone>
          <LivePhone width={150} label="Custom design: shared gallery" scroll={300} className="relative z-0 -ml-10 mt-8 rotate-[6deg]">
            <GalleryPagePreview templateId="botanical" sample={sample} frame />
          </LivePhone>
        </div>
      </ThemeScope>
      {/* the chosen colours and type */}
      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/90 px-3.5 py-2 shadow-sm">
        <span className="whitespace-nowrap text-[0.75rem] font-semibold text-[#56343C]">Your colours</span>
        {["#F3E5E3", "#D6A8A9", "#A77D7D", "#56343C"].map((c) => (
          <span key={c} className="size-4 rounded-full border border-black/10" style={{ background: c }} />
        ))}
        <span className={`${stationery} ml-0.5 text-[1.05rem] leading-none text-[#56343C]`}>Aa</span>
      </div>
    </div>
  );
}
