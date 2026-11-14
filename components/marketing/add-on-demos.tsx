"use client";

import { CheckCircle2, Info, RotateCcw } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Monogram } from "@/components/brand/monogram";
type Attendance = "yes" | "no" | "";

/**
 * Try the guest side of Digital Invitation & RSVP. Nothing is sent or stored:
 * the response stays in this page and disappears on reload.
 */
export function RsvpDemo() {
  const ids = { name: useId(), guests: useId(), diet: useId() };
  const [name, setName] = useState("");
  const [attendance, setAttendance] = useState<Attendance>("");
  const [guests, setGuests] = useState("0");
  const [diet, setDiet] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Please add your name.");
    if (!attendance) return setError("Please let the hosts know if you can come.");
    setError(null);
    setDone(true);
  };

  const reset = () => {
    setName("");
    setAttendance("");
    setGuests("0");
    setDiet("");
    setDone(false);
  };

  return (
    <div className="mx-auto w-full max-w-sm border border-champagne bg-cream px-5 py-7 shadow-soft sm:px-7">
      <div className="text-center">
        <Monogram className="mx-auto h-8 w-[2.4rem] text-burgundy" />
        <p className="mt-3 text-[0.68rem] font-semibold uppercase tracking-[0.26em] text-rosewood">You&apos;re invited</p>
        <p className="mt-1 font-serif text-[1.7rem] leading-tight text-burgundy">Aisyah &amp; Daniel</p>
        <p className="mt-1 text-sm text-muted">Saturday, 24 October 2026 · 7:30 pm</p>
        <p className="text-sm text-muted">Laman Seri Garden Hall, Kuala Lumpur · Dress code: Garden formal</p>
      </div>

      {done ? (
        <div role="status" className="mt-6 text-center">
          <CheckCircle2 className="mx-auto size-8 text-success" aria-hidden />
          <p className="mt-2 font-serif text-xl text-burgundy">{attendance === "yes" ? "See you there!" : "Thank you for letting us know."}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            This is a demo: your response was not sent or saved anywhere. With the real service, the hosts see every reply in their RSVP summary.
          </p>
          <button type="button" onClick={reset} className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-burgundy underline underline-offset-4">
            <RotateCcw className="size-4" aria-hidden /> Try again
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor={ids.name} className="text-sm font-semibold text-ink">
              Your name
            </label>
            <input id={ids.name} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className="mt-1 h-11 w-full border border-line bg-card px-3 text-base" />
          </div>
          <fieldset>
            <legend className="text-sm font-semibold text-ink">Will you attend?</legend>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {(
                [
                  ["yes", "Joyfully accept"],
                  ["no", "Regretfully decline"],
                ] as const
              ).map(([value, label]) => (
                <label
                  key={value}
                  className={`flex min-h-11 cursor-pointer items-center justify-center border px-2 text-center text-sm font-semibold focus-within:ring-2 focus-within:ring-rosewood/40 ${
                    attendance === value ? "border-burgundy bg-burgundy text-ivory" : "border-line bg-card text-ink"
                  }`}
                >
                  <input type="radio" name="rsvp-attendance" value={value} checked={attendance === value} onChange={() => setAttendance(value)} className="sr-only" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          {attendance === "yes" && (
            <>
              <div>
                <label htmlFor={ids.guests} className="text-sm font-semibold text-ink">
                  Accompanying guests
                </label>
                <select id={ids.guests} value={guests} onChange={(e) => setGuests(e.target.value)} className="mt-1 h-11 w-full border border-line bg-card px-3 text-base">
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={ids.diet} className="text-sm font-semibold text-ink">
                  Dietary requirements <span className="font-normal text-muted">(optional)</span>
                </label>
                <input id={ids.diet} value={diet} onChange={(e) => setDiet(e.target.value)} maxLength={120} className="mt-1 h-11 w-full border border-line bg-card px-3 text-base" />
              </div>
            </>
          )}
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <button type="submit" className="h-12 w-full bg-burgundy font-semibold text-ivory hover:bg-wine">
            Send RSVP
          </button>
          <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden /> Demo only. Responses are not sent or stored.
          </p>
        </form>
      )}
    </div>
  );
}
