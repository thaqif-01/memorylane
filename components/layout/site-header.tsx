"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { Logo } from "./logo";

const NAV_LINKS = [
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#occasions", label: "Occasions" },
  { href: "/#sample-album", label: "Sample Album" },
  { href: "/#for-hosts", label: "For Hosts" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-ink transition-colors hover:text-champagne-deep">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/admin/login" className="text-sm font-medium text-ink hover:text-charcoal">
            Sign In
          </Link>
          <Link href="/event/demo" className={buttonClasses({ size: "sm" })}>
            Try the demo
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 inline-flex size-10 items-center justify-center rounded-full text-charcoal hover:bg-charcoal/5 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-ivory px-5 pb-6 pt-2 lg:hidden">
          <ul className="divide-y divide-line">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={close} className="block py-3.5 font-serif text-xl text-charcoal">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/themes" onClick={close} className="block py-3.5 font-serif text-xl text-charcoal">
                Theme Previews
              </Link>
            </li>
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link href="/admin/login" onClick={close} className={buttonClasses({ variant: "secondary" })}>
              Sign In
            </Link>
            <Link href="/event/demo" onClick={close} className={buttonClasses()}>
              Try the demo
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
