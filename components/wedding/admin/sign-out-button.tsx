"use client";

import { Loader2, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";

export function SignOutButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await getBrowserSupabase().auth.signOut().catch(() => undefined);
        router.replace(`/${slug}/admin/login`);
        router.refresh();
      }}
      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-bb-ink px-6 font-bold text-white hover:bg-bb-deep"
    >
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LogOut className="size-4" aria-hidden />}
      Sign in with another account
    </button>
  );
}
