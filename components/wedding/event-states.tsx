import { Loader2 } from "lucide-react";
import { Floral } from "./floral";

/** Shown while the event streams in: the florals appear instantly, the names follow. */
export function EventLoading({ label = "Opening the invitation…" }: { label?: string }) {
  return (
    <div className="relative isolate flex min-h-svh flex-1 items-center justify-center overflow-clip px-6" role="status">
      <Floral name="corner" priority sizes="(min-width: 640px) 420px, 74vw" className="absolute -left-[12vw] -top-[6vw] -z-10 w-[74vw] max-w-[420px] sm:-left-16 sm:-top-10" />
      <Floral name="corner" flip="x" priority sizes="(min-width: 640px) 340px, 58vw" className="absolute -right-[14vw] -top-[10vw] -z-10 w-[58vw] max-w-[340px] opacity-90 sm:-right-16 sm:-top-14" />
      <p className="flex items-center gap-2 font-wedding text-xl italic text-bb-slate">
        <Loader2 className="size-4 animate-spin" aria-hidden /> {label}
      </p>
    </div>
  );
}

/** Development aid: the database keys haven't been added yet. */
export function NotConfigured() {
  return (
    <div className="flex min-h-svh flex-1 flex-col items-center justify-center px-6 text-center">
      <Floral name="rose" sizes="112px" className="w-24" />
      <h1 className="mt-6 font-wedding text-3xl">This guestbook isn&apos;t connected yet</h1>
      <p className="mt-3 max-w-md text-bb-slate">
        Add the Supabase environment variables (see README.md, “Supabase setup”) and restart the server.
      </p>
    </div>
  );
}

export function isNotConfigured(error: unknown): boolean {
  return error instanceof Error && error.message.startsWith("Supabase is not configured");
}
