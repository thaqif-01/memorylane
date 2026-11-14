import { Mail } from "lucide-react";
import Link from "next/link";
import { NAV_LINKS, SITE } from "@/lib/site-config";
import { Logo } from "./logo";

export function SiteFooter() {
  const links = [...NAV_LINKS.slice(1), { href: "/order", label: "Book Now" }, { href: "/admin/login", label: "Organiser demo" }];
  const email = SITE.contact.email;
  return (
    <footer className="bg-wine text-ivory">
      {email && (
        <div className="border-b border-champagne/20">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-8 md:flex-row md:items-center md:justify-between md:py-14">
            <div>
              <h2 className="font-serif text-[1.9rem] leading-tight text-ivory sm:text-[2.3rem]">
                Have something <em className="italic text-champagne">special</em> in mind?
              </h2>
              <p className="mt-2 text-lg text-ivory/80">We&apos;d love to hear about your event.</p>
            </div>
            <a
              href={`mailto:${email}`}
              className="group inline-flex min-h-14 max-w-full items-center gap-4 self-start border border-champagne/50 px-5 py-3 transition-colors hover:border-champagne hover:bg-ivory/[0.05] md:self-auto"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-champagne/60 text-champagne">
                <Mail className="size-[1.15rem]" strokeWidth={1.5} aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-champagne">Email us</span>
                <span className="block break-all text-[1.05rem] font-semibold text-ivory underline-offset-4 group-hover:underline sm:text-lg">{email}</span>
              </span>
            </a>
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 pb-10 pt-12 sm:px-8 md:flex-row md:items-start md:justify-between">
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
