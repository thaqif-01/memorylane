import type { Metadata } from "next";
import { MemoriesPanel } from "@/components/admin/memories-panel";

export const metadata: Metadata = { title: "Memories" };
// Rendered client-side behind the demo session check (see ../layout.tsx).
export const instant = false;

export default function AdminMemoriesPage() {
  return <MemoriesPanel />;
}
