"use client";

import type { ReactNode } from "react";
import { useDemoState } from "@/lib/demo-store";

// Gives the sample event's upload and album pages the colours of the event's
// template (see .event-theme-* in globals.css), so the guest journey matches
// its invitation instead of the Evermory brand palette.
export function EventThemeScope({ children }: { children: ReactNode }) {
  const { event } = useDemoState();
  return <div className={`event-theme-${event.category} flex min-h-dvh flex-1 flex-col bg-ivory text-ink`}>{children}</div>;
}
