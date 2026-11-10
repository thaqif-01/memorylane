import Link from "next/link";
import { contactHref, NAV_LINKS, SITE } from "@/lib/site-config";
import { Logo } from "./logo";

export function SiteFooter() {
  const contact = contactHref();
  const links = [...NAV_LINKS.slice(1), { href: "/admin/login", label: "Organiser demo" }];
  return (
    <footer className="bg-wine text-ivory">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 pb-10 pt-14 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo tone="light" />
          <p className="mt-5 max-w-xs font-serif text-lg italic leading-snug text-ivory/85">{SITE.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-10 sm:grid-cols-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-11 items-center text-[0.95rem] text-ivory/85 underline-offset-4 hover:text-white hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
            {contact && (
              <li>
                <a href={contact} className="inline-flex min-h-11 items-center text-[0.95rem] text-ivory/85 underline-offset-4 hover:text-white hover:underline">
                  Contact
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
      <div className="border-t border-champagne/20">
        <p className="mx-auto max-w-7xl px-4 py-5 text-sm text-ivory/75 sm:px-8">
          &copy; {SITE.year} {SITE.name}. Made in Malaysia.
        </p>
      </div>
    </footer>
  );
}
