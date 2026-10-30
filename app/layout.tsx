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
    default: "Evermory · Every Moment, Remembered Forever",
    template: "%s · Evermory",
  },
  description: "A beautiful digital guestbook for weddings, celebrations and special events.",
  applicationName: "Evermory",
};

export const viewport: Viewport = {
  themeColor: "#3a000c",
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
