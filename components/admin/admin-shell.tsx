"use client";

import { CalendarHeart, ExternalLink, FlaskConical, Images, LayoutDashboard, Loader2, LogOut, QrCode, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { demoActions, useDemoState, useHydrated } from "@/lib/demo-store";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/memories", label: "Memories", icon: Images },
  { href: "/admin/event", label: "Event Details", icon: CalendarHeart },
  { href: "/admin/qr", label: "QR Code", icon: QrCode },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

// Demo-only route guard. It checks a flag in browser state, which anyone can
// change in dev tools, so it is NOT security. A real build would verify a
// server session before rendering anything here.
export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useHydrated();
  const { adminSignedIn, event } = useDemoState();

  useEffect(() => {
    if (hydrated && !adminSignedIn) router.replace("/admin/login");
  }, [hydrated, adminSignedIn, router]);

  if (!hydrated || !adminSignedIn) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper text-sm text-muted" role="status">
        <Loader2 className="mr-2 size-4 animate-spin" aria-hidden /> Checking your demo session…
      </div>
    );
  }

  function signOut() {
    demoActions.signOut();
    router.replace("/admin/login");
  }

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[16.5rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-ivory px-5 py-6 lg:flex">
        <Logo />
        <div className="mt-8 rounded-xl border border-line bg-white p-3.5">
          <p className="text-[0.7rem] uppercase tracking-[0.18em] text-muted">Event</p>
          <p className="mt-1 font-serif text-lg leading-tight text-charcoal">{event.name}</p>
          <Link href="/event/demo" target="_blank" className="mt-2 inline-flex items-center gap-1 text-xs text-champagne-deep hover:underline">
            View guest page <ExternalLink className="size-3" aria-hidden />
          </Link>
        </div>
        <nav aria-label="Dashboard" className="mt-6 flex-1">
          <ul className="space-y-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    isActive(item.href) ? "bg-charcoal text-ivory" : "text-ink hover:bg-charcoal/5"
                  }`}
                >
                  <item.icon className="size-4" aria-hidden />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          onClick={signOut}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink transition-colors hover:bg-charcoal/5"
        >
          <LogOut className="size-4" aria-hidden /> Sign Out
        </button>
        <p className="mt-4 flex items-start gap-2 border-t border-line pt-4 text-xs leading-relaxed text-muted">
          <FlaskConical className="mt-0.5 size-3.5 shrink-0 text-champagne-deep" aria-hidden />
          Demo dashboard. Data lives in this browser and access is not secured.
        </p>
      </aside>

      {/* Mobile and tablet top bar */}
      <div className="sticky top-0 z-30 border-b border-line bg-ivory/95 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Logo />
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-ink hover:bg-charcoal/5"
          >
            <LogOut className="size-4" aria-hidden /> Sign Out
          </button>
        </div>
        <nav aria-label="Dashboard" className="overflow-x-auto px-2 pb-2">
          <ul className="flex gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-sm ${
                    isActive(item.href) ? "bg-charcoal text-ivory" : "text-ink hover:bg-charcoal/5"
                  }`}
                >
                  <item.icon className="size-4" aria-hidden />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
