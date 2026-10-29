import Link from "next/link";
import { Logo } from "./logo";

const COLUMNS = [
  {
    title: "Experience",
    links: [
      { href: "/event/demo", label: "Guest invitation" },
      { href: "/event/demo/upload", label: "Upload a memory" },
      { href: "/event/demo/album", label: "Shared album" },
    ],
  },
  {
    title: "Hosts",
    links: [
      { href: "/admin/login", label: "Organiser sign in" },
      { href: "/admin", label: "Dashboard" },
      { href: "/themes", label: "Theme previews" },
    ],
  },
  {
    title: "Learn",
    links: [
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#occasions", label: "Occasions" },
      { href: "/#for-hosts", label: "For hosts" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Every guest. Every moment. One beautiful collection.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-champagne-deep">{column.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-ink transition-colors hover:text-charcoal hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-5 py-5 text-xs text-muted sm:px-8">
          MemoryLane is a design prototype. All events, guests and photos shown are sample content.
        </p>
      </div>
    </footer>
  );
}
