import type { Metadata } from "next";
import { QrPanel } from "@/components/admin/qr-panel";

export const metadata: Metadata = { title: "QR code" };
// Rendered client-side behind the demo session check (see ../layout.tsx).
export const instant = false;

export default function AdminQrPage() {
  return <QrPanel />;
}
