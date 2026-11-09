"use client";

import { CalendarHeart, ExternalLink, Images, LayoutDashboard, Loader2, LogOut, QrCode, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { EvermoryEmblem, Logo } from "@/components/layout/logo";
import { Botanical } from "@/components/ui/botanical";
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
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-paper text-muted" role="status">
        <EvermoryEmblem className="size-10 text-rosewood" />
        <p className="flex items-center gap-2">
          <Loader2 className="size-4 animate-spin" aria-hidden /> Opening your Evermory dashboard…
        </p>
      </div>
    );
  }

  function signOut() {
    demoActions.signOut();
    router.replace("/admin/login");
  }

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[17rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col bg-burgundy px-5 py-7 text-blush lg:flex">
        <Logo tone="light" />
        <div className="mt-9 rounded-md border border-blush/15 p-4">
          <p className="text-sm text-blush/75">Your event</p>
          <p className="mt-1 font-serif text-lg leading-snug text-blush">{event.name}</p>
          <Link
            href="/event/demo"
            target="_blank"
            className="mt-2 inline-flex items-center gap-1 text-sm text-blush/85 underline-offset-4 hover:text-blush hover:underline"
          >
            View guest page <ExternalLink className="size-3.5" aria-hidden />
          </Link>
        </div>
        <nav aria-label="Dashboard" className="mt-7 flex-1">
          <ul className="space-y-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-lg px-3.5 font-bold transition-colors ${
                    isActive(item.href) ? "bg-rosewood text-blush" : "text-blush/85 hover:bg-blush/10 hover:text-blush"
                  }`}
                >
                  <item.icon className="size-[1.1rem]" aria-hidden />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          onClick={signOut}
          className="flex min-h-11 items-center gap-3 rounded-lg px-3.5 font-bold text-blush/85 transition-colors hover:bg-blush/10 hover:text-blush"
        >
          <LogOut className="size-[1.1rem]" aria-hidden /> Sign Out
        </button>
        <Botanical name="roseSprigDivider" className="mx-auto mt-4 w-36 text-blush/45" />
        <p className="mt-4 border-t border-blush/15 pt-4 text-sm leading-relaxed text-blush/75">
          Demo dashboard. Data lives in this browser and access is not secured.
        </p>
      </aside>

      {/* Phone and tablet: forest top bar with scrollable section tabs */}
      <div className="sticky top-0 z-30 bg-burgundy text-blush lg:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Logo tone="light" />
          <button
            type="button"
            onClick={signOut}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-bold text-blush/90 hover:bg-blush/10"
          >
            <LogOut className="size-4" aria-hidden /> Sign Out
          </button>
        </div>
        <nav aria-label="Dashboard" className="overflow-x-auto px-3 pb-3">
          <ul className="flex gap-1.5">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-[0.95rem] font-bold ${
                    isActive(item.href) ? "bg-rosewood text-blush" : "text-blush/85 hover:bg-blush/10"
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

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</main>
    </div>
  );
}
