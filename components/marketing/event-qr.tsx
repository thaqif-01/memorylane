"use client";

import { QRCodeSVG } from "qrcode.react";
import { useHydrated } from "@/lib/demo-store";

// A real, scannable QR code for the sample wedding. The origin is only known in
// the browser, so the server renders an empty square of the same size.
export function EventQr({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  return (
    <div className={`aspect-square ${className}`}>
      {hydrated && (
        <QRCodeSVG
          value={`${window.location.origin}/event/demo`}
          size={256}
          level="M"
          fgColor="#20352F"
          bgColor="#FFFFFF"
          marginSize={0}
          title="QR code for the sample wedding"
          className="h-full w-full"
        />
      )}
    </div>
  );
}
