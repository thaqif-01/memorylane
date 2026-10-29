import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";

// The dashboard is gated by browser-only demo state, so AdminShell renders its
// pages only on the client. Each page therefore exports `instant = false` to opt
// out of instant-navigation validation, which expects them in the static shell.
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
