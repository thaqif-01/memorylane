import Link from "next/link";
import { Botanical } from "@/components/ui/botanical";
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
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col items-center gap-6 border-t border-cream/15 pb-12 pt-12 text-center">
          <Botanical name="roseBloom" className="w-12 text-cream/60" />
          <Logo tone="light" />
          <p className="font-serif text-xl italic text-cream/90">Every moment, remembered forever.</p>
          <nav aria-label="Footer" className="mt-2">
            <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3">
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
      </div>
      <div className="border-t border-cream/15">
        <p className="mx-auto max-w-7xl px-5 py-5 text-center text-sm text-cream/75 sm:px-8">
          Evermory is a design prototype. Every event, guest and photo shown is sample content.
        </p>
      </div>
    </footer>
  );
}
