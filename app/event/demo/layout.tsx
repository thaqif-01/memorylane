import type { ReactNode } from "react";
import { EventThemeScope } from "@/components/event/event-theme-scope";

export default function DemoEventLayout({ children }: { children: ReactNode }) {
  return <EventThemeScope>{children}</EventThemeScope>;
}
