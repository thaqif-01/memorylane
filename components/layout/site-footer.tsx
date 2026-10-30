import Link from "next/link";
import { Logo } from "./logo";

const LINKS = [
  { href: "/event/demo", label: "Sample wedding" },
  { href: "/event/demo/album", label: "Sample album" },
  { href: "/themes", label: "Event themes" },
  { href: "/admin/login", label: "Organiser sign in" },
];

export function SiteFooter() {
  return (
    <footer className="bg-burgundy text-cream">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 py-14 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-sm">
          <Logo tone="light" />
          <p className="mt-4 font-serif text-xl italic text-cream/90">Every moment, remembered forever.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[0.95rem] text-cream/90 underline-offset-4 hover:text-cream hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-cream/15">
        <p className="mx-auto max-w-7xl px-5 py-5 text-sm text-cream/75 sm:px-8">
          Evermory is a design prototype. Every event, guest and photo shown is sample content.
        </p>
      </div>
    </footer>
  );
}
