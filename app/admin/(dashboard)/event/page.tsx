import type { Metadata } from "next";
import { EventDetailsPanel } from "@/components/admin/event-details-panel";

export const metadata: Metadata = { title: "Event details" };
// Rendered client-side behind the demo session check (see ../layout.tsx).
export const instant = false;

export default function AdminEventPage() {
  return <EventDetailsPanel />;
}
