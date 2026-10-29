import type { Metadata } from "next";
import { OverviewPanel } from "@/components/admin/overview-panel";

export const metadata: Metadata = { title: "Dashboard" };
// Rendered client-side behind the demo session check (see layout.tsx).
export const instant = false;

export default function AdminOverviewPage() {
  return <OverviewPanel />;
}
