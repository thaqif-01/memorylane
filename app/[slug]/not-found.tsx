import Link from "next/link";
import { Floral } from "@/components/wedding/floral";

export default function EventNotFound() {
  return (
    <main className="flex min-h-svh flex-1 flex-col items-center justify-center px-6 text-center">
      <Floral name="rose" sizes="112px" className="w-24" />
      <h1 className="mt-6 font-wedding text-4xl">We couldn&apos;t find this guestbook</h1>
      <p className="mt-3 max-w-sm text-bb-slate">
        Please check the link or scan the QR code at the venue again.
      </p>
      <Link href="/" className="mt-8 inline-flex min-h-12 items-center rounded-full border border-bb-soft bg-white px-6 font-bold text-bb-ink hover:border-bb-slate">
        Visit Evermory
      </Link>
    </main>
  );
}
