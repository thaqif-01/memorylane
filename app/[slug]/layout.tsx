import type { Viewport } from "next";
import { Cormorant_Garamond, Pinyon_Script } from "next/font/google";

// Customer event pages (guest site, album, organiser dashboard). Every event
// shares this code; what differs per couple comes from its database row.

// Cormorant Garamond: a delicate, high-contrast serif for wedding headings.
const cormorant = Cormorant_Garamond({
  variable: "--font-wedding-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

// Pinyon Script: used sparingly, for the ampersand and a few flourishes.
const pinyon = Pinyon_Script({
  variable: "--font-wedding-script",
  subsets: ["latin"],
  weight: "400",
});

export const viewport: Viewport = {
  themeColor: "#f5f8fc",
};

export default function EventLayout({ children }: LayoutProps<"/[slug]">) {
  return (
    <div className={`${cormorant.variable} ${pinyon.variable} bb-theme flex min-h-dvh flex-1 flex-col bg-bb-mist text-bb-ink`}>
      {children}
    </div>
  );
}
