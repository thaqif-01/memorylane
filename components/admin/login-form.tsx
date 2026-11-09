"use client";

import { AlertCircle, ArrowLeft, Eye, EyeOff, FlaskConical, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type FormEvent } from "react";
import { Logo } from "@/components/layout/logo";
import { Botanical } from "@/components/ui/botanical";
import { Button } from "@/components/ui/button";
import { demoActions, useDemoState, useHydrated } from "@/lib/demo-store";
import { galleryImages } from "@/lib/image-assets";
import { DEMO_CREDENTIALS } from "@/lib/mock-data";

export function LoginForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { adminSignedIn } = useDemoState();
  const emailId = useId();
  const passwordId = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Already signed in to the demo? Go straight to the dashboard.
  useEffect(() => {
    if (hydrated && adminSignedIn) router.replace("/admin");
  }, [hydrated, adminSignedIn, router]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }
    setSubmitting(true);
    setError(null);
    if (demoActions.signIn(email, password)) {
      router.push("/admin");
    } else {
      setSubmitting(false);
      setError("Those details don't match the demo account. Use the demo credentials shown below.");
    }
  }

  const image = galleryImages.candlelitTable;

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/demo" className="inline-flex min-h-11 items-center gap-1.5 text-sm text-ink hover:text-burgundy">
            <ArrowLeft className="size-4" aria-hidden /> Back to demo
          </Link>
        </div>

        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <p className="font-serif text-lg italic text-rosewood">Organiser sign in</p>
          <h1 className="mt-3 font-serif text-5xl text-burgundy">Welcome back</h1>
          <p className="mt-3 text-muted">Sign in to manage your event, review memories and download your album.</p>

          <form onSubmit={onSubmit} noValidate className="mt-10 space-y-5">
            <div>
              <label htmlFor={emailId} className="font-bold text-burgundy">
                Email
              </label>
              <input
                id={emailId}
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 h-12 w-full rounded-md border border-line bg-card px-4 text-base text-burgundy focus:border-rosewood focus:outline-none focus:ring-2 focus:ring-rosewood/25"
              />
            </div>
            <div>
              <label htmlFor={passwordId} className="font-bold text-burgundy">
                Password
              </label>
              <div className="relative mt-2">
                <input
                  id={passwordId}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 w-full rounded-md border border-line bg-card pl-4 pr-12 text-base text-burgundy focus:border-rosewood focus:outline-none focus:ring-2 focus:ring-rosewood/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-burgundy/5 hover:text-burgundy"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-md bg-danger/8 px-4 py-3 text-sm text-danger">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden /> Opening dashboard…
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <aside className="mt-8 rounded-lg border border-rosewood/30 bg-petal/40 p-5" aria-labelledby="demo-access">
            <h2 id="demo-access" className="flex items-center gap-2 font-bold text-burgundy">
              <FlaskConical className="size-4 text-rosewood" aria-hidden /> Demo access
            </h2>
            <dl className="mt-3 grid grid-cols-[5rem_1fr] gap-y-1 text-sm">
              <dt className="text-muted">Email</dt>
              <dd className="font-mono text-[0.82rem] text-burgundy">{DEMO_CREDENTIALS.email}</dd>
              <dt className="text-muted">Password</dt>
              <dd className="font-mono text-[0.82rem] text-burgundy">{DEMO_CREDENTIALS.password}</dd>
            </dl>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                setEmail(DEMO_CREDENTIALS.email);
                setPassword(DEMO_CREDENTIALS.password);
                setError(null);
              }}
            >
              Fill in demo details
            </Button>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              This sign-in is simulated in your browser. It doesn&apos;t contact any server and is not real security.
            </p>
          </aside>
        </main>
      </div>

      <div className="relative hidden overflow-hidden bg-burgundy lg:block">
        <Image src={image.src} alt="" fill loading="eager" fetchPriority="high" sizes="55vw" className="object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-t from-burgundy/80 via-transparent to-transparent" />
        <Botanical name="roseCornerSpray" className="absolute -left-6 -top-4 w-80 text-blush/45" />
        <figure className="absolute inset-x-12 bottom-12 max-w-md text-ivory">
          <blockquote className="font-serif text-3xl italic leading-snug">
            &ldquo;Table 7 before the chaos began. Thank you for seating all the cousins together.&rdquo;
          </blockquote>
          <figcaption className="mt-4 text-sm text-blush/80">Kavin · Aisyah &amp; Daniel&apos;s wedding</figcaption>
        </figure>
      </div>
    </div>
  );
}
