// Evermory business details used across the marketing site.
//
// Contact details shown on the site (footer, order page). WhatsApp is not set:
// add it only when there is a real business number.
//   whatsapp: international format without "+" or spaces, e.g. "60123456789"
//   email:    the public enquiries address

export const SITE: { name: string; tagline: string; year: number; contact: { whatsapp: string; email: string } } = {
  name: "Evermory",
  tagline: "Every guest has a moment worth remembering.",
  /** Shown in the footer copyright line. Static, so pages can prerender. */
  year: 2026,
  contact: {
    whatsapp: "",
    email: "evermory.my@gmail.com",
  },
};

/** Main navigation, shared by the header and footer. */
export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#templates", label: "Templates" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/add-ons", label: "Add-ons" },
  { href: "/#faq", label: "FAQ" },
  { href: "/demo", label: "Demo" },
];
