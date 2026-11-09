"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { Logo } from "./logo";

const NAV_LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#events", label: "Events" },
  { href: "/#templates", label: "Templates" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-ivory/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:h-18 sm:px-8">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-[0.95rem] text-ink transition-colors hover:text-moss">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden sm:block lg:ml-0">
          <Link href="/demo" className={buttonClasses({ size: "sm" })}>
            Explore Demo
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 inline-flex size-11 items-center justify-center rounded-lg text-forest hover:bg-forest/[0.06] lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-ivory px-4 pb-6 pt-2 sm:px-8 lg:hidden">
          <ul className="divide-y divide-line">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={close} className="block py-3.5 font-serif text-xl text-forest">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/demo" onClick={close} className={buttonClasses({ size: "lg", className: "mt-5 w-full" })}>
            Explore Demo
          </Link>
        </nav>
      )}
    </header>
  );
}
