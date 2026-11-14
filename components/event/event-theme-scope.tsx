"use client";

import type { ReactNode } from "react";
import { useDemoState } from "@/lib/demo-store";
import { ThemeScope } from "./theme-scope";

// Gives the sample event's invitation, upload page and album the event's
// chosen template and palette (set in the organiser dashboard), so all three
// pages read as one event theme.
export function EventThemeScope({ children }: { children: ReactNode }) {
  const { event } = useDemoState();
  return (
    <ThemeScope templateId={event.templateId} paletteId={event.paletteId} className="flex min-h-dvh flex-1 flex-col">
      {children}
    </ThemeScope>
  );
}
