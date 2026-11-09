"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { Logo } from "./logo";

const NAV_LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#occasions", label: "Occasions" },
  { href: "/#templates", label: "Templates" },
  { href: "/demo", label: "Demo" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-champagne/20 bg-burgundy text-ivory">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:h-[4.5rem] sm:px-8">
        <Logo tone="light" />

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[0.84rem] font-medium uppercase tracking-[0.12em] text-ivory/85 transition-colors hover:text-champagne"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden sm:block lg:ml-0">
          <Link href="/demo" className={buttonClasses({ size: "sm", variant: "light" })}>
            Explore the Demo
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 inline-flex size-11 items-center justify-center rounded-md text-ivory hover:bg-ivory/10 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-champagne/20 bg-burgundy px-4 pb-6 pt-2 sm:px-8 lg:hidden">
          <ul className="divide-y divide-champagne/20">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={close} className="block py-3.5 font-serif text-xl text-ivory">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/demo" onClick={close} className={buttonClasses({ size: "lg", variant: "light", className: "mt-5 w-full" })}>
            Explore the Demo
          </Link>
        </nav>
      )}
    </header>
  );
}
