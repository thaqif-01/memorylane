import type { Metadata } from "next";
import { SettingsPanel } from "@/components/admin/settings-panel";

export const metadata: Metadata = { title: "Settings" };
// Rendered client-side behind the demo session check (see ../layout.tsx).
export const instant = false;

export default function AdminSettingsPage() {
  return <SettingsPanel />;
}
