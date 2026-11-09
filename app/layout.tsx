import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, DM_Sans, Pinyon_Script } from "next/font/google";
import "./globals.css";

// Bodoni Moda: high-contrast Didone for headlines, section titles and template
// names. The optical-size axis keeps hairlines sturdy at smaller sizes.
const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

// DM Sans: clean, highly legible sans for body copy, navigation, forms,
// pricing details and the organiser dashboard.
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

// Pinyon Script: calligraphic accents only (a word in a heading, a signature).
const pinyon = Pinyon_Script({
  variable: "--font-pinyon",
  subsets: ["latin"],
  weight: "400",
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
  themeColor: "#570d13",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      data-scroll-behavior="smooth"
      className={`${bodoni.variable} ${dmSans.variable} ${pinyon.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
