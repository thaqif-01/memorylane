// Evermory business details used across the marketing site.
//
// Contact: fill in at least one. Until then, "Contact Evermory" buttons are
// hidden rather than pointing nowhere.
//   whatsapp: international format without "+" or spaces, e.g. "60123456789"
//   email:    e.g. "hello@example.com"

export const SITE: { name: string; tagline: string; year: number; contact: { whatsapp: string; email: string } } = {
  name: "Evermory",
  tagline: "Every guest has a moment worth remembering.",
  /** Shown in the footer copyright line. Static, so pages can prerender. */
  year: 2026,
  contact: {
    whatsapp: "",
    email: "",
  },
};

/** Main navigation, shared by the header and footer. */
export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#templates", label: "Templates" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/demo", label: "Demo" },
];

/** The best contact link, or null when no contact details are set. */
export function contactHref(topic?: string): string | null {
  const text = topic ? `Hi Evermory, I'd like to ask about ${topic}.` : "Hi Evermory, I'd like to ask about a guestbook for my event.";
  if (SITE.contact.whatsapp) return `https://wa.me/${SITE.contact.whatsapp}?text=${encodeURIComponent(text)}`;
  if (SITE.contact.email) return `mailto:${SITE.contact.email}?subject=${encodeURIComponent(topic ?? "Evermory enquiry")}`;
  return null;
}
