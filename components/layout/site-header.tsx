"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { NAV_LINKS } from "@/lib/site-config";
import { Logo } from "./logo";

// Burgundy bar with the ivory logo, the main links and one call to action.
// A fine champagne rule separates it from the deep burgundy hero below.
// On phones the links fold into a simple sheet under the bar.
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-champagne/25 bg-burgundy text-ivory">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:h-[4.5rem] sm:px-8">
        <Logo tone="light" />

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.href === pathname ? "page" : undefined}
              className="nav-underline inline-flex min-h-11 items-center text-[0.92rem] font-medium text-ivory/80 transition-colors duration-300 hover:text-white aria-[current]:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden sm:block lg:ml-0">
          <Link href="/demo" className={buttonClasses({ size: "sm", variant: "light" })}>
            Explore Demo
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
          {open ? <X className="size-6" strokeWidth={1.5} aria-hidden /> : <Menu className="size-6" strokeWidth={1.5} aria-hidden />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="animate-fade-up border-t border-champagne/25 bg-burgundy px-4 pb-6 pt-1 sm:px-8 lg:hidden">
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.href} className="border-b border-champagne/20">
                <Link
                  href={link.href}
                  onClick={close}
                  aria-current={link.href === pathname ? "page" : undefined}
                  className="flex min-h-13 items-center font-serif text-[1.35rem] text-ivory aria-[current]:text-champagne"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/demo" onClick={close} className={buttonClasses({ size: "lg", variant: "light", className: "mt-6 w-full" })}>
            Explore Demo
          </Link>
        </nav>
      )}
    </header>
  );
}
