import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Bodoni_Moda, Cormorant_Garamond, Fraunces, Instrument_Sans, Jost, Pinyon_Script } from "next/font/google";
import { BackgroundMusic } from "@/components/brand/background-music";
import { BotanicalFilters } from "@/components/event/templates/botanical-filters";
import "./globals.css";

// --- Evermory brand ---------------------------------------------------------

// Bodoni Moda: high-contrast Didone for headlines, section titles and template
// names. The optical-size axis keeps hairlines sturdy at smaller sizes.
const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

// Instrument Sans: a crisp, slightly condensed grotesque for body copy,
// navigation, forms, prices and the organiser dashboard. Pairs with Bodoni's
// contrast without competing with it.
const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["wdth"],
});

// Pinyon Script: calligraphic accents only (the Botanical template's
// invitation line, a signature). Never body copy, labels or prices.
const pinyon = Pinyon_Script({
  variable: "--font-pinyon",
  subsets: ["latin"],
  weight: "400",
});

// --- Event templates ----------------------------------------------------------
// Not preloaded: a page downloads them only when it shows that template.

// Cormorant Garamond: the Botanical template's stationery serif.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
  preload: false,
});

// Jost: the Modern template's geometric sans, for display and text alike.
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  style: ["normal", "italic"],
  preload: false,
});

// Fraunces (soft axis): the Joyful template's expressive display face.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT", "WONK"],
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Evermory · Digital Event Guestbook",
    template: "%s · Evermory",
  },
  description:
    "Every guest has a moment worth remembering. Collect photos, videos and messages from every guest with one QR code. For weddings, engagements, birthdays, corporate events and family celebrations.",
  applicationName: "Evermory",
};

export const viewport: Viewport = {
  themeColor: "#440512",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      data-scroll-behavior="smooth"
      // The Grand Entrance marks <html> before React loads when the doors were
      // already opened this session (components/brand/grand-entrance.tsx).
      suppressHydrationWarning
      className={`${bodoni.variable} ${instrument.variable} ${pinyon.variable} ${cormorant.variable} ${jost.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        {/* Watercolor filters for the Botanical event template (colour-free, shared). */}
        <BotanicalFilters />
        {/* Piano music started by the homepage doors; shown only on marketing pages.
            It reads the URL, so it sits in Suspense to keep dynamic routes prerenderable. */}
        <Suspense fallback={null}>
          <BackgroundMusic />
        </Suspense>
      </body>
    </html>
  );
}
