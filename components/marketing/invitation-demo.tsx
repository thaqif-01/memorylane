"use client";

import {
  CalendarDays,
  CalendarPlus,
  House,
  MapPin,
  MessageCircle,
  MessageCircleHeart,
  Minus,
  Music,
  Navigation,
  Pause,
  Phone,
  Plus,
  Send,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type FormEvent, type ReactNode, type Ref } from "react";
import type { InvitationFeatureId } from "@/lib/add-ons";
import { getSampleEvent } from "@/lib/event-design";

// An interactive sample of the Digital Invitation add-on: a traditional
// stationery-style wedding card on ivory paper, framed with watercolor florals
// and a fine ornamental border, with a bottom bar for Home, Calendar,
// Navigation, RSVP / Wish and Guest List. Song and Effects are floating
// controls; Countdown and Contacts live on the Home screen.
//
// It is a demo. Nothing is sent or stored: replies stay in this component's
// state until the page is reloaded, the song is a short melody generated in
// the browser, and buttons that would call the hosts or open a maps app show
// a note instead. The only real action is the calendar file, which describes
// this sample event.

const wedding = getSampleEvent("wedding")!;
const [FIRST, SECOND] = wedding.hosts.split(" & ");

/** A date that stays ahead of today for a while, so the countdown has something to count. */
const EVENT = {
  start: new Date("2027-06-12T19:30:00+08:00"),
  end: new Date("2027-06-12T23:00:00+08:00"),
  weekday: "Saturday",
  day: "12",
  month: "June",
  year: "2027",
  time: "7:30 pm – 11:00 pm",
  venue: wedding.venue.split(",")[0],
  area: wedding.venue.split(",").slice(1).join(",").trim(),
};

const PLUM = "#463A57";
const PLUM_SOFT = "#5E5470";
const GOLD = "#B89A6A";

const script = "font-[family-name:var(--font-pinyon)] font-normal";
const serif = "font-[family-name:var(--font-cormorant)]";

const paper: CSSProperties = {
  backgroundColor: "#FBF7EF",
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.4 0 0 0 0 0.33 0 0 0 0 0.25 0 0 0 0.08 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
};

type Screen = "home" | "calendar" | "navigation" | "rsvp" | "guests";

const NAV: { id: Screen; label: string; Icon: LucideIcon }[] = [
  { id: "home", label: "Home", Icon: House },
  { id: "calendar", label: "Calendar", Icon: CalendarDays },
  { id: "navigation", label: "Navigation", Icon: Navigation },
  { id: "rsvp", label: "RSVP / Wish", Icon: MessageCircleHeart },
  { id: "guests", label: "Guest List", Icon: Users },
];

interface Reply {
  name: string;
  attending: boolean;
  guests: number;
  wish: string;
  mine?: boolean;
}

const SAMPLE_REPLIES: Reply[] = [
  { name: "Farah & Iskandar", attending: true, guests: 2, wish: "Congratulations, both of you! May your home always be full of laughter." },
  { name: "Mei Ling", attending: true, guests: 1, wish: "So happy for you two. Can't wait to dance at the reception!" },
  { name: "Uncle Rahman's family", attending: true, guests: 4, wish: "Selamat pengantin baru. Wishing you a lifetime of happiness." },
  { name: "Priya", attending: false, guests: 0, wish: "Sorry I'll miss it! Sending all my love from Penang." },
];

// --- Pieces ----------------------------------------------------------------------

/** Fine double rule with a small flourish at each corner. */
function OrnamentFrame() {
  const corner = (
    <path d="M2 34 V10 Q2 2 10 2 H34 M8 30 V14 Q8 8 14 8 H30 M14 14 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0" fill="none" stroke={GOLD} strokeWidth="1" />
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-3">
      <div className="absolute inset-0 border" style={{ borderColor: `${GOLD}99` }} />
      <div className="absolute inset-[6px] border" style={{ borderColor: `${GOLD}55` }} />
      {[
        "left-[-1px] top-[-1px]",
        "right-[-1px] top-[-1px] -scale-x-100",
        "bottom-[-1px] left-[-1px] -scale-y-100",
        "bottom-[-1px] right-[-1px] -scale-100",
      ].map((pos) => (
        <svg key={pos} viewBox="0 0 36 36" className={`absolute size-9 bg-transparent ${pos}`}>
          {corner}
        </svg>
      ))}
    </div>
  );
}

function Divider({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 160 14" className={`mx-auto h-3.5 w-36 ${className}`}>
      <path d="M2 7 H62 M98 7 H158" stroke={GOLD} strokeWidth="0.8" />
      <path d="M80 2 C76 7 76 7 80 12 C84 7 84 7 80 2 Z M68 7 C72 4 75 5 77 7 C75 9 72 10 68 7 Z M92 7 C88 4 85 5 83 7 C85 9 88 10 92 7 Z" fill={GOLD} opacity="0.85" />
    </svg>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h4 className={`${serif} text-center text-[1.45rem] font-semibold leading-tight`} style={{ color: PLUM }}>
      {children}
    </h4>
  );
}

function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return now;
}

function Countdown() {
  const now = useNow();
  const left = now === null ? null : Math.max(0, EVENT.start.getTime() - now);
  const parts =
    left === null
      ? null
      : [
          { label: "Days", value: Math.floor(left / 86_400_000) },
          { label: "Hours", value: Math.floor(left / 3_600_000) % 24 },
          { label: "Mins", value: Math.floor(left / 60_000) % 60 },
          { label: "Secs", value: Math.floor(left / 1000) % 60 },
        ];
  return (
    <div>
      <p className="sr-only">Countdown to the wedding</p>
      <div className="grid grid-cols-4 gap-1.5" role="timer" aria-live="off">
        {(parts ?? [{ label: "Days" }, { label: "Hours" }, { label: "Mins" }, { label: "Secs" }]).map((p) => (
          <div key={p.label} className="rounded-md border bg-white/60 py-2 text-center" style={{ borderColor: `${GOLD}66` }}>
            <p className={`${serif} text-[1.5rem] font-semibold leading-none tabular-nums`} style={{ color: PLUM }}>
              {"value" in p ? String(p.value).padStart(2, "0") : "--"}
            </p>
            <p className="mt-1 text-[0.66rem] font-semibold uppercase tracking-[0.08em]" style={{ color: PLUM_SOFT }}>
              {p.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Petals drifting down the card. Hidden for people who prefer reduced motion. */
function Petals() {
  const petals = Array.from({ length: 14 }, (_, i) => ({
    left: (i * 37) % 100,
    delay: -((i * 1.7) % 9),
    dur: 8 + ((i * 3) % 5),
    drift: ((i % 3) - 1) * 40,
    size: 8 + ((i * 5) % 6),
    hue: i % 3 === 0 ? "#D8C9E6" : i % 3 === 1 ? "#EBDDE3" : "#C9B6DC",
  }));
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {petals.map((p, i) => (
        <span
          key={i}
          className="petal-fall absolute top-0 opacity-0"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size * 0.72,
              background: p.hue,
              borderRadius: "70% 10% 70% 10%",
              "--delay": `${p.delay}s`,
              "--dur": `${p.dur}s`,
              "--drift": `${p.drift}px`,
              "--spin": `${180 + i * 25}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** A short, original music-box melody made with the Web Audio API (no audio file). */
function useMelody() {
  const ctx = useRef<AudioContext | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [playing, setPlaying] = useState(false);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    ctx.current?.close();
    ctx.current = null;
    setPlaying(false);
  };

  const play = () => {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ac = new Ctor();
    ctx.current = ac;
    // A gentle phrase in F major, one note every 0.42 s.
    const notes = [65, 69, 72, 77, 76, 72, 74, 69, 70, 74, 77, 81, 79, 76, 77, 0];
    let step = 0;
    const note = () => {
      const midi = notes[step % notes.length];
      step += 1;
      if (!midi || ac.state === "closed") return;
      const t = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.06, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.3);
      osc.connect(gain).connect(ac.destination);
      osc.start(t);
      osc.stop(t + 1.35);
    };
    note();
    timer.current = setInterval(note, 420);
    setPlaying(true);
  };

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
    ctx.current?.close();
  }, []);

  return { playing, toggle: () => (playing ? stop() : play()), start: () => !playing && play() };
}

function icsFile() {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Evermory//Sample invitation//EN",
    "BEGIN:VEVENT",
    `UID:sample-wedding-${stamp(EVENT.start)}@evermory`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(EVENT.start)}`,
    `DTEND:${stamp(EVENT.end)}`,
    `SUMMARY:${wedding.hosts.replace("&", "and")}'s Wedding (sample)`,
    `LOCATION:${wedding.venue.replace(/,/g, "\\,")}`,
    "DESCRIPTION:A sample event from the Evermory Digital Invitation demo.",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return new Blob([lines.join("\r\n")], { type: "text/calendar" });
}

// --- Screens ---------------------------------------------------------------------

function HomeScreen({ onNote }: { onNote: (text: string) => void }) {
  return (
    <div className="relative min-h-full pb-8">
      {/* The card */}
      <div className="relative mx-auto min-h-[37rem] px-9 pb-[8.5rem] pt-[9.5rem] text-center">
        <OrnamentFrame />
        <Image src="/images/botanical/lavender-bloom/cluster.webp" alt="" width={600} height={805} sizes="190px" className="pointer-events-none absolute -left-4 -top-6 w-[56%]" />
        <Image src="/images/botanical/lavender-bloom/spray.webp" alt="" width={290} height={340} sizes="110px" className="pointer-events-none absolute -right-2 -top-3 w-[32%] -scale-x-100" />
        <Image src="/images/botanical/lavender-bloom/posy.webp" alt="" width={520} height={535} sizes="130px" className="pointer-events-none absolute -bottom-4 -right-4 w-[38%] rotate-180" />

        <div className="relative">
          <p className={`${serif} text-[0.95rem] font-semibold uppercase tracking-[0.16em]`} style={{ color: PLUM_SOFT }}>
            The wedding of
          </p>
          <h3 className="mt-2" style={{ color: PLUM }}>
            <span className={`${script} block text-[3.4rem] leading-[1.05]`}>{FIRST}</span>
            <span className={`${serif} block text-[1.3rem] italic leading-none`}>&amp;</span>
            <span className={`${script} block text-[3.4rem] leading-[1.05]`}>{SECOND}</span>
          </h3>
          <Divider className="mt-4" />

          <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3" style={{ color: PLUM }}>
            <p className="border-y py-1 text-[0.8rem] font-semibold uppercase tracking-[0.1em]" style={{ borderColor: `${GOLD}99` }}>
              {EVENT.weekday}
            </p>
            <p className={`${serif} text-[2.9rem] font-semibold leading-none`}>{EVENT.day}</p>
            <p className="border-y py-1 text-[0.8rem] font-semibold uppercase tracking-[0.1em]" style={{ borderColor: `${GOLD}99` }}>
              {EVENT.month}
            </p>
          </div>
          <p className="mt-1 text-[0.85rem] font-semibold tracking-[0.12em]" style={{ color: PLUM }}>
            {EVENT.year}
          </p>
          <p className="mt-3 text-[0.92rem]" style={{ color: PLUM_SOFT }}>
            {EVENT.time}
          </p>
          <p className={`${serif} mt-1 text-[1.2rem] font-semibold leading-snug`} style={{ color: PLUM }}>
            {EVENT.venue}
          </p>
          <p className="text-[0.88rem]" style={{ color: PLUM_SOFT }}>
            {EVENT.area}
          </p>

          <p className={`${serif} mx-auto mt-5 max-w-[15rem] text-[1.12rem] italic leading-snug`} style={{ color: PLUM_SOFT }}>
            With joyful hearts and the blessings of our families, we invite you to celebrate our wedding and share in the joy of our new beginning.
          </p>
        </div>
      </div>

      {/* Countdown */}
      <div className="px-6 pt-2">
        <SectionTitle>Counting down</SectionTitle>
        <div className="mt-3">
          <Countdown />
        </div>
      </div>

      {/* Contacts */}
      <div data-contacts className="scroll-mt-20 px-6 pt-8">
        <SectionTitle>Contacts</SectionTitle>
        <ul className="mt-3 space-y-2">
          {[`${FIRST}'s family`, `${SECOND}'s family`].map((who) => (
            <li key={who} className="flex items-center justify-between gap-2 rounded-lg border bg-white/60 py-2 pl-3.5 pr-2" style={{ borderColor: `${GOLD}55` }}>
              <span className="text-[0.92rem] font-semibold" style={{ color: PLUM }}>
                {who}
              </span>
              <span className="flex gap-1.5">
                {[
                  { Icon: Phone, label: "Call" },
                  { Icon: MessageCircle, label: "WhatsApp" },
                ].map(({ Icon, label }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => onNote(`${label}: in your invitation this opens ${who === `${FIRST}'s family` ? FIRST : SECOND}'s number. This sample has no numbers.`)}
                    className="inline-flex size-10 items-center justify-center rounded-full text-white transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{ background: PLUM, outlineColor: PLUM }}
                  >
                    <Icon className="size-4" strokeWidth={1.8} aria-hidden />
                    <span className="sr-only">
                      {label} {who}
                    </span>
                  </button>
                ))}
              </span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => onNote("Add to contacts: in your invitation this saves the hosts' numbers to the guest's phone.")}
          className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border text-[0.88rem] font-semibold"
          style={{ borderColor: PLUM, color: PLUM }}
        >
          <Plus className="size-4" aria-hidden /> Add to contacts
        </button>
      </div>
    </div>
  );
}

function CalendarScreen({ onNote }: { onNote: (text: string) => void }) {
  // June 2027 starts on a Tuesday.
  const firstWeekday = 2;
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const save = () => {
    const url = URL.createObjectURL(icsFile());
    const a = document.createElement("a");
    a.href = url;
    a.download = "aisyah-daniel-wedding-sample.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNote("Calendar file downloaded. Open it to add the sample event to your calendar.");
  };
  return (
    <div className="px-6 pb-8 pt-16">
      <SectionTitle>Save the date</SectionTitle>
      <p className={`${script} mt-1 text-center text-[2.1rem] leading-tight`} style={{ color: PLUM }}>
        {EVENT.month} {EVENT.year}
      </p>
      <div className="mt-4 rounded-xl border bg-white/60 p-3" style={{ borderColor: `${GOLD}66` }}>
        <div className="grid grid-cols-7 text-center text-[0.68rem] font-semibold uppercase" style={{ color: PLUM_SOFT }}>
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <span key={i} className="py-1">
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 text-center text-[0.88rem] tabular-nums" style={{ color: PLUM }}>
          {Array.from({ length: firstWeekday }, (_, i) => (
            <span key={`b${i}`} />
          ))}
          {days.map((d) => {
            const isDay = String(d) === EVENT.day;
            return (
              <span key={d} className="flex h-8 items-center justify-center">
                <span
                  className={`inline-flex size-7 items-center justify-center rounded-full ${isDay ? "font-semibold text-white" : ""}`}
                  style={isDay ? { background: PLUM } : undefined}
                  aria-label={isDay ? `${d} ${EVENT.month}, the wedding day` : undefined}
                >
                  {d}
                </span>
              </span>
            );
          })}
        </div>
      </div>
      <p className="mt-4 text-center text-[0.95rem] font-semibold" style={{ color: PLUM }}>
        {EVENT.weekday}, {EVENT.day} {EVENT.month} {EVENT.year}
      </p>
      <p className="text-center text-[0.9rem]" style={{ color: PLUM_SOFT }}>
        {EVENT.time}
      </p>
      <div className="mt-4">
        <Countdown />
      </div>
      <button
        type="button"
        onClick={save}
        className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg text-[0.9rem] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ background: PLUM, outlineColor: PLUM }}
      >
        <CalendarPlus className="size-4" aria-hidden /> Add to calendar
      </button>
    </div>
  );
}

function NavigationScreen({ onNote }: { onNote: (text: string) => void }) {
  return (
    <div className="px-6 pb-8 pt-16">
      <SectionTitle>Getting there</SectionTitle>
      <p className={`${serif} mt-3 text-center text-[1.3rem] font-semibold leading-snug`} style={{ color: PLUM }}>
        {EVENT.venue}
      </p>
      <p className="text-center text-[0.9rem]" style={{ color: PLUM_SOFT }}>
        {EVENT.area}
      </p>
      {/* An illustrated map, not a real one. */}
      <div aria-hidden className="relative mt-4 h-52 overflow-hidden rounded-xl border" style={{ borderColor: `${GOLD}66`, background: "#EEF0E6" }}>
        <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <rect x="190" y="18" width="90" height="62" rx="10" fill="#DCE5D0" />
          <circle cx="60" cy="160" r="36" fill="#DCE5D0" />
          <path d="M-10 120 C60 110 110 140 170 112 S260 60 320 70" stroke="#FFFFFF" strokeWidth="14" fill="none" />
          <path d="M120 -10 C130 60 110 120 140 210" stroke="#FFFFFF" strokeWidth="10" fill="none" />
          <path d="M-10 40 H320" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M140 210 C150 150 170 120 168 96" stroke={PLUM} strokeWidth="3" strokeDasharray="6 5" fill="none" />
        </svg>
        <span className="absolute left-[56%] top-[50%] flex -translate-x-1/2 -translate-y-full flex-col items-center">
          <span className="rounded-md bg-white px-2 py-1 text-[0.72rem] font-semibold shadow" style={{ color: PLUM }}>
            {EVENT.venue}
          </span>
          <MapPin className="mt-0.5 size-7 fill-white" style={{ color: PLUM }} strokeWidth={1.8} />
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {["Google Maps", "Waze"].map((app) => (
          <button
            key={app}
            type="button"
            onClick={() => onNote(`${app}: in your invitation this opens directions to your venue.`)}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg text-[0.9rem] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ background: PLUM, outlineColor: PLUM }}
          >
            <Navigation className="size-4" aria-hidden /> {app}
          </button>
        ))}
      </div>
      <p className="mt-4 text-center text-[0.85rem] leading-relaxed" style={{ color: PLUM_SOFT }}>
        Parking is available at the hall. Please arrive 15 minutes early.
      </p>
    </div>
  );
}

function RsvpScreen({ onSubmit }: { onSubmit: (reply: Reply) => void }) {
  const [name, setName] = useState("");
  const [attending, setAttending] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(1);
  const [wish, setWish] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Please enter your name.");
    if (attending === null) return setError("Please let the couple know if you can attend.");
    onSubmit({ name: name.trim(), attending, guests: attending ? guests : 0, wish: wish.trim(), mine: true });
  };

  const field = "mt-1.5 block w-full rounded-lg border bg-white/80 px-3 py-2.5 text-[0.95rem] outline-none focus:ring-2";
  const fieldStyle = { borderColor: `${GOLD}88`, color: PLUM, "--tw-ring-color": `${PLUM}55` } as CSSProperties;

  return (
    <form onSubmit={submit} noValidate className="px-6 pb-8 pt-16">
      <SectionTitle>RSVP &amp; Wish</SectionTitle>
      <p className="mt-1 text-center text-[0.9rem]" style={{ color: PLUM_SOFT }}>
        Kindly reply by 12 May 2027
      </p>

      <fieldset className="mt-5">
        <legend className="text-[0.9rem] font-semibold" style={{ color: PLUM }}>
          Attendance
        </legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {[
            { value: true, label: "Attending" },
            { value: false, label: "Can't attend" },
          ].map((o) => (
            <label
              key={o.label}
              className="flex h-11 cursor-pointer items-center justify-center rounded-lg border text-[0.9rem] font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
              style={attending === o.value ? { background: PLUM, borderColor: PLUM, color: "#fff", outlineColor: PLUM } : { borderColor: `${GOLD}88`, color: PLUM, outlineColor: PLUM }}
            >
              <input type="radio" name="sample-attendance" className="sr-only" checked={attending === o.value} onChange={() => setAttending(o.value)} />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>

      {attending && (
        <div className="mt-4 flex items-center justify-between">
          <span id="sample-guests" className="text-[0.9rem] font-semibold" style={{ color: PLUM }}>
            Number of guests
          </span>
          <span className="flex items-center gap-2" role="group" aria-labelledby="sample-guests">
            <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} className="inline-flex size-10 items-center justify-center rounded-full border" style={{ borderColor: `${GOLD}88`, color: PLUM }}>
              <Minus className="size-4" aria-hidden />
              <span className="sr-only">Fewer guests</span>
            </button>
            <span className="w-6 text-center text-[1.05rem] font-semibold tabular-nums" style={{ color: PLUM }} aria-live="polite">
              {guests}
            </span>
            <button type="button" onClick={() => setGuests((g) => Math.min(6, g + 1))} className="inline-flex size-10 items-center justify-center rounded-full border" style={{ borderColor: `${GOLD}88`, color: PLUM }}>
              <Plus className="size-4" aria-hidden />
              <span className="sr-only">More guests</span>
            </button>
          </span>
        </div>
      )}

      <label className="mt-4 block text-[0.9rem] font-semibold" style={{ color: PLUM }}>
        Your name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="off" className={field} style={fieldStyle} />
      </label>
      <label className="mt-4 block text-[0.9rem] font-semibold" style={{ color: PLUM }}>
        Your wish for the couple
        <textarea value={wish} onChange={(e) => setWish(e.target.value)} maxLength={240} rows={3} className={`${field} resize-none`} style={fieldStyle} />
      </label>

      {error && (
        <p role="alert" className="mt-3 text-[0.88rem] font-semibold text-[#9B2335]">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg text-[0.9rem] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ background: PLUM, outlineColor: PLUM }}
      >
        <Send className="size-4" aria-hidden /> Send reply
      </button>
      <p className="mt-2.5 text-center text-[0.8rem] leading-snug" style={{ color: PLUM_SOFT }}>
        Demo only: your reply stays on this page and is not sent or saved.
      </p>
    </form>
  );
}

function GuestsScreen({ replies }: { replies: Reply[] }) {
  const coming = replies.filter((r) => r.attending);
  const headcount = 124 + coming.filter((r) => r.mine).reduce((n, r) => n + r.guests, 0);
  return (
    <div className="px-6 pb-8 pt-16">
      <SectionTitle>Guest list</SectionTitle>
      <div className="mt-4 grid grid-cols-3 gap-1.5 text-center">
        {[
          { label: "Attending", value: headcount },
          { label: "Can't attend", value: 14 + replies.filter((r) => r.mine && !r.attending).length },
          { label: "Wishes", value: 96 + replies.filter((r) => r.mine && r.wish).length },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border bg-white/60 py-2.5" style={{ borderColor: `${GOLD}66` }}>
            <p className={`${serif} text-[1.6rem] font-semibold leading-none tabular-nums`} style={{ color: PLUM }}>
              {s.value}
            </p>
            <p className="mt-1 text-[0.7rem] font-semibold" style={{ color: PLUM_SOFT }}>
              {s.label}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-center text-[0.78rem]" style={{ color: PLUM_SOFT }}>
        Sample numbers
      </p>
      <ul className="mt-4 space-y-2.5">
        {replies.map((r, i) => (
          <li key={`${r.name}-${i}`} className="rounded-lg border bg-white/70 px-3.5 py-3" style={{ borderColor: r.mine ? PLUM : `${GOLD}55` }}>
            <p className="flex items-baseline justify-between gap-2">
              <span className="text-[0.92rem] font-semibold" style={{ color: PLUM }}>
                {r.name}
                {r.mine && <span className="ml-1.5 text-[0.75rem] font-semibold" style={{ color: PLUM_SOFT }}>(you, demo)</span>}
              </span>
              <span className="shrink-0 text-[0.75rem] font-semibold" style={{ color: r.attending ? "#3F6B4A" : "#8A4A52" }}>
                {r.attending ? `Attending · ${r.guests}` : "Can't attend"}
              </span>
            </p>
            {r.wish && (
              <p className={`${serif} mt-1 text-[1.02rem] italic leading-snug`} style={{ color: PLUM_SOFT }}>
                {r.wish}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

// --- The phone -------------------------------------------------------------------

/** Lets the feature list beside the phone show a feature on it. */
export interface InvitationDemoHandle {
  show: (feature: InvitationFeatureId) => void;
}

const FEATURE_SCREEN: Record<InvitationFeatureId, Screen> = {
  calendar: "calendar",
  countdown: "calendar",
  contacts: "home",
  navigation: "navigation",
  song: "home",
  effects: "home",
  attendance: "rsvp",
  "rsvp-wish": "rsvp",
  "guest-list": "guests",
};

export function InvitationDemo({ ref }: { ref?: Ref<InvitationDemoHandle> }) {
  const [screen, setScreen] = useState<Screen>("home");
  const [effects, setEffects] = useState(true);
  const [replies, setReplies] = useState<Reply[]>(SAMPLE_REPLIES);
  const [note, setNote] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const song = useMelody();

  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(null), 4200);
    return () => clearTimeout(id);
  }, [note]);

  const go = (s: Screen) => {
    setScreen(s);
    scroller.current?.scrollTo({ top: 0 });
  };

  const figure = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => ({
    show(feature) {
      go(FEATURE_SCREEN[feature]);
      if (feature === "effects") setEffects(true);
      if (feature === "song") song.start();
      if (feature === "contacts") requestAnimationFrame(() => {
          const el = scroller.current?.querySelector<HTMLElement>("[data-contacts]");
          if (el) scroller.current?.scrollTo({ top: el.offsetTop - 70, behavior: "smooth" });
        });
      // Bring the phone back into view when it has scrolled out (phones and tablets, where the list sits below it).
      const box = figure.current?.getBoundingClientRect();
      if (box && (box.bottom < 120 || box.top > window.innerHeight - 120)) figure.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    },
  }));

  const control = "inline-flex size-10 items-center justify-center rounded-full border bg-white/90 shadow-sm backdrop-blur transition-colors focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <figure ref={figure} className="mx-auto w-full max-w-[22.5rem]">
      <div className="rounded-[2.9rem] bg-[#221c2a] p-[9px] shadow-[0_2px_4px_rgb(0_0_0/0.2),0_40px_70px_-34px_rgb(52_40_70/0.75)]">
        <section aria-label="Interactive sample of a Digital Invitation" className="relative h-[44rem] overflow-hidden rounded-[2.35rem]" style={paper}>
          {/* Notch */}
          <span aria-hidden className="absolute left-1/2 top-2 z-40 h-[22px] w-[34%] -translate-x-1/2 rounded-full bg-[#221c2a]" />

          {/* Sample label, Song and Effects */}
          <div className="absolute inset-x-0 top-0 z-30 flex items-start justify-between px-4 pt-10">
            <span className="rounded-full px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-white" style={{ background: PLUM }}>
              Sample
            </span>
            <span className="flex gap-2">
              <button type="button" onClick={song.toggle} aria-pressed={song.playing} className={control} style={{ borderColor: `${GOLD}88`, color: PLUM, outlineColor: PLUM }}>
                {song.playing ? <Pause className="size-4" aria-hidden /> : <Music className="size-4" aria-hidden />}
                <span className="sr-only">{song.playing ? "Pause the song" : "Play the song (a sample melody)"}</span>
              </button>
              <button type="button" onClick={() => setEffects((on) => !on)} aria-pressed={effects} className={control} style={{ borderColor: `${GOLD}88`, color: effects ? "#fff" : PLUM, background: effects ? PLUM : undefined, outlineColor: PLUM }}>
                <Sparkles className="size-4" aria-hidden />
                <span className="sr-only">Falling petal effect</span>
              </button>
            </span>
          </div>
          {song.playing && (
            <p className="absolute left-1/2 top-[5.4rem] z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/90 px-3 py-1 text-[0.72rem] font-semibold shadow-sm" style={{ color: PLUM }}>
              ♪ Now playing: sample melody
            </p>
          )}

          {effects && <Petals />}

          {/* Screen content */}
          <div ref={scroller} className="absolute inset-x-0 bottom-[4.25rem] top-0 overflow-y-auto [scrollbar-width:none]">
            {screen === "home" && <HomeScreen onNote={setNote} />}
            {screen === "calendar" && <CalendarScreen onNote={setNote} />}
            {screen === "navigation" && <NavigationScreen onNote={setNote} />}
            {screen === "rsvp" && (
              <RsvpScreen
                onSubmit={(reply) => {
                  setReplies((r) => [reply, ...r.filter((x) => !x.mine)]);
                  go("guests");
                  setNote("Thank you! Your sample reply is on the guest list. Nothing was sent or saved.");
                }}
              />
            )}
            {screen === "guests" && <GuestsScreen replies={replies} />}
          </div>

          {/* Demo note */}
          <p
            role="status"
            className={`absolute inset-x-3 bottom-[4.9rem] z-40 rounded-xl px-3.5 py-2.5 text-[0.82rem] leading-snug text-white shadow-lg transition-[opacity,transform] duration-300 ${note ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`}
            style={{ background: "rgb(46 37 58 / 0.94)" }}
          >
            {note}
          </p>

          {/* Bottom navigation */}
          <nav aria-label="Invitation" className="absolute inset-x-0 bottom-0 z-30 border-t bg-[#FBF7EF] px-1.5 pb-2 pt-1.5" style={{ borderColor: `${GOLD}66` }}>
            <ul className="grid grid-cols-5">
              {NAV.map(({ id, label, Icon }) => {
                const active = screen === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => go(id)}
                      aria-current={active ? "page" : undefined}
                      className="flex h-14 w-full flex-col items-center justify-center gap-1 rounded-xl px-0.5 text-center text-[0.62rem] font-semibold leading-[1.1] tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2"
                      style={{ color: active ? PLUM : PLUM_SOFT, background: active ? "#ECE4F2" : undefined, outlineColor: PLUM }}
                    >
                      <Icon className="size-5" strokeWidth={active ? 2 : 1.6} aria-hidden />
                      <span>{label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </section>
      </div>
      <figcaption className="mt-4 text-center text-[0.9rem] leading-relaxed" style={{ color: PLUM_SOFT }}>
        Interactive demo. Try the menu, song and petals. Replies are not sent or saved.
      </figcaption>
    </figure>
  );
}
