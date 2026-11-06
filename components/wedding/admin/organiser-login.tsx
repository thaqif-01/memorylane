"use client";

import { Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Floral } from "@/components/wedding/floral";
import { getBrowserSupabase } from "@/lib/supabase/client";

// Organiser sign-in with Supabase Auth (email + password). Signing in only
// creates a session; the dashboard then checks on the server that this
// account organises this particular event.
export function OrganiserLogin({ slug, couple }: { slug: string; couple: string | null }) {
  const router = useRouter();
  const emailId = useId();
  const passwordId = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim() || !password) return setError("Please enter your email and password.");
    setBusy(true);
    setError(null);
    try {
      const { error: signInError } = await getBrowserSupabase().auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) {
        setError(
          signInError.message.toLowerCase().includes("invalid")
            ? "That email and password don't match. Please try again."
            : "We couldn't sign you in right now. Please try again.",
        );
        setBusy(false);
        return;
      }
      router.replace(`/${slug}/admin`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error && err.message.startsWith("Supabase is not configured") ? "Sign-in isn't set up yet." : "We couldn't sign you in right now. Please try again.");
      setBusy(false);
    }
  }

  return (
    <main className="relative isolate flex min-h-svh flex-1 flex-col items-center justify-center overflow-clip px-5 py-16">
      <Floral name="corner" priority sizes="(min-width: 640px) 380px, 66vw" className="absolute -left-[12vw] -top-[8vw] -z-10 w-[66vw] max-w-[380px] sm:-left-16 sm:-top-12" />
      <Floral name="cluster" sizes="(min-width: 640px) 360px, 80vw" className="absolute -bottom-10 -right-[10vw] -z-10 w-[80vw] max-w-[360px] opacity-70" />

      <div className="w-full max-w-sm">
        <div className="text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-white text-bb-slate shadow-sm">
            <LockKeyhole className="size-5" aria-hidden />
          </span>
          <p className="mt-5 text-[0.78rem] font-bold uppercase tracking-[0.3em] text-bb-slate">Organiser sign in</p>
          <h1 className="mt-2 font-wedding text-[2.2rem] font-medium leading-tight">{couple ?? "Your guestbook"}</h1>
        </div>

        <form onSubmit={submit} noValidate className="mt-8 space-y-5 rounded-3xl bg-white/85 p-6 shadow-[0_30px_60px_-40px_rgb(37_54_74/0.5)] backdrop-blur">
          <div>
            <label htmlFor={emailId} className="text-sm font-bold text-bb-ink">Email</label>
            <input
              id={emailId}
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 block h-13 w-full rounded-xl border border-bb-line bg-white px-4 text-base focus:border-bb-slate focus:outline-none focus:ring-2 focus:ring-bb-sky"
            />
          </div>
          <div>
            <label htmlFor={passwordId} className="text-sm font-bold text-bb-ink">Password</label>
            <div className="relative mt-1.5">
              <input
                id={passwordId}
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block h-13 w-full rounded-xl border border-bb-line bg-white pl-4 pr-13 text-base focus:border-bb-slate focus:outline-none focus:ring-2 focus:ring-bb-sky"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute right-1 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-bb-slate hover:text-bb-ink"
              >
                {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
          </div>
          {error && (
            <p role="alert" className="text-sm font-bold text-[#8a2f25]">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-bb-ink px-6 font-bold text-white hover:bg-bb-deep disabled:opacity-70"
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-bb-slate">
          Organiser accounts are set up by Evermory.{" "}
          <Link href={`/${slug}`} className="font-bold text-bb-ink underline decoration-bb-soft underline-offset-4">
            Back to the guest page
          </Link>
        </p>
      </div>
    </main>
  );
}
