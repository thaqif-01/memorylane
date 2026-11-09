import Link from "next/link";
import { Monogram } from "@/components/brand/monogram";
import { contactHref, SITE } from "@/lib/site-config";
import { Logo } from "./logo";

const LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#occasions", label: "Occasions" },
  { href: "/#templates", label: "Templates" },
  { href: "/demo", label: "Demo" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteFooter() {
  const contact = contactHref();
  return (
    <footer className="relative overflow-hidden bg-wine text-ivory">
      {/* The monogram as a quiet watermark. */}
      <Monogram className="pointer-events-none absolute -right-16 -top-6 h-72 w-[22rem] text-ivory/[0.05] sm:right-6" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-12 pt-16 sm:px-8 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-6">
          <Logo tone="light" />
          <p className="mt-6 max-w-sm font-serif text-[1.35rem] italic leading-snug text-ivory/90">{SITE.tagline}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/80">
            Evermory gathers every guest&apos;s photos and messages into one beautiful digital guestbook. Made in
            Malaysia.
          </p>
        </div>
        <nav aria-label="Footer" className="md:col-span-3 md:col-start-8">
          <p className="text-[0.78rem] font-semibold uppercase tracking-[0.3em] text-champagne">Explore</p>
          <ul className="mt-4 space-y-2.5">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[0.95rem] text-ivory/85 underline-offset-4 hover:text-white hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-2">
          <p className="text-[0.78rem] font-semibold uppercase tracking-[0.3em] text-champagne">Begin</p>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link href="/event/demo" className="text-[0.95rem] text-ivory/85 underline-offset-4 hover:text-white hover:underline">
                Guest demo
              </Link>
            </li>
            <li>
              <Link href="/admin/login" className="text-[0.95rem] text-ivory/85 underline-offset-4 hover:text-white hover:underline">
                Organiser demo
              </Link>
            </li>
            {contact && (
              <li>
                <a href={contact} className="text-[0.95rem] text-ivory/85 underline-offset-4 hover:text-white hover:underline">
                  Contact
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-champagne/20">
        <p className="mx-auto max-w-7xl px-4 py-5 text-sm text-ivory/75 sm:px-8">
          &copy; {SITE.year} {SITE.name}. Event photos shown on this site are samples.
        </p>
      </div>
    </footer>
  );
}
