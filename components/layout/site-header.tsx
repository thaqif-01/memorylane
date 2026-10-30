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
    <header className="sticky top-0 z-40 border-b border-line bg-ivory/95 backdrop-blur-sm">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[0.95rem] font-bold text-ink transition-colors hover:text-wine"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <Link href="/admin/login" className="text-[0.95rem] font-bold text-ink transition-colors hover:text-wine">
            Sign In
          </Link>
          <Link href="/admin/login" className={buttonClasses({ size: "sm" })}>
            Create Your Guestbook
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 inline-flex size-11 items-center justify-center rounded-lg text-burgundy hover:bg-burgundy/[0.06] lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-ivory px-5 pb-6 pt-2 lg:hidden">
          <ul className="divide-y divide-line">
            {[...NAV_LINKS, { href: "/themes", label: "Event Themes" }].map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={close} className="block py-3.5 font-serif text-xl text-burgundy">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link href="/admin/login" onClick={close} className={buttonClasses()}>
              Create Your Guestbook
            </Link>
            <Link href="/admin/login" onClick={close} className={buttonClasses({ variant: "secondary" })}>
              Sign In
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
