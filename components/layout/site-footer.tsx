import Link from "next/link";
import { Botanical } from "@/components/ui/botanical";
import { contactHref, SITE } from "@/lib/site-config";
import { Logo } from "./logo";

const LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#templates", label: "Templates" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
  { href: "/demo", label: "Demo" },
];

export function SiteFooter() {
  const contact = contactHref();
  return (
    <footer className="relative overflow-hidden bg-forest text-mist">
      <Botanical name="leafBranch" className="absolute -right-4 -top-10 w-16 rotate-[28deg] text-sage/25 sm:right-16" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <Logo tone="light" />
          <p className="mt-4 max-w-sm font-serif text-xl italic leading-snug text-mist/90">{SITE.tagline}</p>
          <p className="mt-3 text-sm text-mist/70">Digital event guestbooks, made in Malaysia.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[0.95rem] text-mist/90 underline-offset-4 hover:text-white hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
            {contact && (
              <li>
                <a href={contact} className="text-[0.95rem] text-mist/90 underline-offset-4 hover:text-white hover:underline">
                  Contact
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
      <div className="relative border-t border-mist/15">
        <p className="mx-auto max-w-7xl px-4 py-5 text-sm text-mist/70 sm:px-8">
          &copy; {SITE.year} {SITE.name}. Event photos shown on this site are samples.
        </p>
      </div>
    </footer>
  );
}
