import type { Metadata, Viewport } from "next";
import { Lato, Playfair_Display } from "next/font/google";
import "./globals.css";

// Playfair Display: high-contrast editorial serif for headings and the wordmark.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

// Lato: warm, highly legible sans for body copy, buttons and navigation.
// Lato ships 400 and 700 only, so "semibold" UI text renders at 700.
const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "Evermory · Digital Event Guestbook",
    template: "%s · Evermory",
  },
  description:
    "Every guest has a moment worth remembering. Collect photos, videos and messages from every guest with one QR code. For weddings, corporate events, birthdays and family celebrations.",
  applicationName: "Evermory",
};

export const viewport: Viewport = {
  themeColor: "#20352f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      data-scroll-behavior="smooth"
      className={`${playfair.variable} ${lato.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
