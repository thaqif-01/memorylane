"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { MUSIC } from "./background-music";
import { Monogram } from "./monogram";

// Evermory Grand Entrance: a pair of burgundy double doors with the EM
// monogram in a champagne medallion over the seam, and nothing else. A click
// or tap anywhere on the doors (or Enter on the medallion, which is the
// keyboard control) swings them inward to reveal the homepage, which is
// already loaded behind them.
//
// Appearance policy (change ENTRANCE to adjust):
// - Shown on the first homepage visit of a browser session.
// - Once opened or skipped, it stays away for the rest of the session,
//   including refreshes, using sessionStorage only (no cookies, nothing kept
//   after the browser is closed).
// - An inline script hides it before first paint for returning visitors, so
//   they never see the doors flash.
// - Reduced motion: the doors fade instead of swinging. Escape enters at once.

export const ENTRANCE = {
  storageKey: "evermory:entrance",
  /** How long the doors take to swing open, in ms (matches globals.css). */
  openMs: 1600,
  /** The fade after the doors open, in ms. */
  fadeMs: 500,
  /**
   * Played when the doors open (not on Escape). The file has about two
   * seconds of silence before the creak, so playback starts at `startAt`
   * seconds. Set `src` to "" to turn the sound off.
   */
  sound: { src: "/sounds/door-open.mp3", startAt: 2.1, volume: 0.75 },
};

type Phase = "closed" | "opening" | "fading" | "gone";

/**
 * Plays the door sound from the already-downloaded file. The audio context is
 * created synchronously inside the click so browsers allow it to play; any
 * failure (no Web Audio, file missing) is silent and never blocks the doors.
 */
function playDoorSound(file: Promise<ArrayBuffer | null> | null) {
  if (!file) return;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    void (async () => {
      try {
        const data = await file;
        if (!data) return void ctx.close();
        const buffer = await ctx.decodeAudioData(data.slice(0));
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        gain.gain.value = ENTRANCE.sound.volume;
        source.connect(gain).connect(ctx.destination);
        source.onended = () => void ctx.close();
        source.start(0, Math.min(ENTRANCE.sound.startAt, Math.max(0, buffer.duration - 0.1)));
      } catch {
        void ctx.close();
      }
    })();
  } catch {
    /* sound is a nicety; the doors open regardless */
  }
}

const HIDE_BEFORE_PAINT = `try{if(sessionStorage.getItem(${JSON.stringify(ENTRANCE.storageKey)})){document.documentElement.setAttribute("data-entered","")}}catch(e){}`;

function readOpened() {
  try {
    return sessionStorage.getItem(ENTRANCE.storageKey) !== null;
  } catch {
    return false;
  }
}
const subscribe = () => () => {};

/** Corner flourish for the door frame. */
function Flourish({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="1" className={className}>
      <path d="M2 58 V18 Q2 2 18 2 H58" />
      <path d="M10 58 V24 Q10 10 24 10 H58" opacity="0.6" />
      <path d="M18 18 c6 -2 10 2 8 7 c-2 4 -8 3 -8 -1" />
    </svg>
  );
}

/** One door leaf. `side` decides the hinge, the mirror and the swing. */
function Door({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  return (
    <div className={`ge-door ge-door-${side} absolute inset-y-0 w-1/2 ${left ? "left-0" : "right-0"}`}>
      <div className="ge-velvet absolute inset-0" style={{ transform: left ? undefined : "scaleX(-1)" }}>
        {/* frame */}
        <div className="absolute inset-y-[3%] left-[7%] right-[4%] border border-champagne/45 sm:left-[6%] sm:right-[3%]">
          <div className="absolute inset-[7px] border border-champagne/20" />
          <Flourish className="absolute -left-px -top-px size-10 text-champagne/70 sm:size-14" />
          <Flourish className="absolute -bottom-px -left-px size-10 -scale-y-100 text-champagne/70 sm:size-14" />
        </div>
        {/* upper arched panel */}
        <div className="absolute left-[18%] right-[13%] top-[9%] h-[52%] rounded-t-[999px] border border-champagne/40 shadow-[inset_0_0_28px_rgb(0_0_0/0.25)] sm:left-[17%] sm:right-[12%]">
          <div className="absolute inset-[6px] rounded-t-[999px] border border-champagne/15" />
        </div>
        {/* lower panel */}
        <div className="absolute bottom-[8%] left-[18%] right-[13%] h-[22%] border border-champagne/35 shadow-[inset_0_0_22px_rgb(0_0_0/0.25)] sm:left-[17%] sm:right-[12%]">
          <div className="absolute inset-[6px] border border-champagne/15" />
        </div>
        {/* pull handle beside the seam */}
        <div className="absolute right-[4.5%] top-[36%] h-[13%] w-[5px] rounded-full bg-gradient-to-b from-[#e3cfa8] via-champagne to-[#8a6f4a] shadow-[0_4px_8px_rgb(0_0_0/0.35)] sm:right-[3.5%] sm:w-[6px]" />
        {/* shading that deepens as the leaf swings away */}
        <div className="ge-shade absolute inset-0 bg-gradient-to-r from-black/0 to-black/60" />
      </div>
    </div>
  );
}

export function EvermoryGrandEntrance() {
  const opened = useSyncExternalStore(subscribe, readOpened, () => false);
  const [phase, setPhase] = useState<Phase>("closed");
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const sound = useRef<Promise<ArrayBuffer | null> | null>(null);
  const visible = !opened && phase !== "gone";

  // Fetch the door sound while the doors are showing, so it plays the moment they open.
  useEffect(() => {
    if (!visible || readOpened() || !ENTRANCE.sound.src || sound.current) return;
    sound.current = fetch(ENTRANCE.sound.src)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .catch(() => null);
  }, [visible]);

  // While the doors are closed, the page behind can't be reached by keyboard or screen reader.
  useEffect(() => {
    if (!visible || phase !== "closed") return;
    const others = [...document.body.children].filter((el) => el !== root.current && !["SCRIPT", "STYLE", "TEMPLATE"].includes(el.tagName)) as HTMLElement[];
    const changed = others.filter((el) => !el.inert);
    changed.forEach((el) => (el.inert = true));
    button.current?.focus();
    return () => changed.forEach((el) => (el.inert = false));
  }, [visible, phase]);

  const enter = (instant: boolean) => {
    if (phase !== "closed") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Remembered once the doors are fully open, so the animation isn't cut short.
    const finish = () => {
      try {
        sessionStorage.setItem(ENTRANCE.storageKey, "opened");
      } catch {
        /* private mode: the doors simply show again next visit */
      }
      setPhase("gone");
      document.documentElement.setAttribute("data-entered", "");
    };
    if (instant) return finish();
    playDoorSound(sound.current);
    // Background music starts with the doors (components/brand/background-music.tsx).
    window.dispatchEvent(new Event(MUSIC.startEvent));
    if (reduced) {
      setPhase("fading");
      setTimeout(finish, 350);
      return;
    }
    setPhase("opening");
    setTimeout(() => setPhase("fading"), ENTRANCE.openMs - 150);
    setTimeout(finish, ENTRANCE.openMs - 150 + ENTRANCE.fadeMs);
  };

  useEffect(() => {
    if (!visible || phase !== "closed") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && enter(true);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!visible) return null;

  return (
    <>
      {/* Hides the entrance before first paint when it was already opened this session. */}
      <script dangerouslySetInnerHTML={{ __html: HIDE_BEFORE_PAINT }} />
      <div
        ref={root}
        data-phase={phase}
        role="dialog"
        aria-modal="true"
        aria-label="Welcome to Evermory"
        aria-describedby="ge-hint"
        onClick={() => enter(false)}
        className="grand-entrance fixed inset-0 z-[100] h-dvh cursor-pointer overflow-hidden"
        style={{ "--ge-open": `${ENTRANCE.openMs}ms`, "--ge-fade": `${ENTRANCE.fadeMs}ms` } as CSSProperties}
      >
        {/* light from the room beyond, seen through the seam as the doors part */}
        <div aria-hidden className="ge-light absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_50%,rgb(255_244_222/0.95),rgb(247_237_221/0.4)_45%,transparent_75%)]" />

        <div className="ge-stage absolute inset-0">
          <Door side="left" />
          <Door side="right" />
          {/* the seam */}
          <div aria-hidden className="ge-seam absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#1a0207]" />
          <div aria-hidden className="ge-seam-glow absolute inset-y-0 left-1/2 w-[6px] -translate-x-1/2 bg-gradient-to-b from-transparent via-[#fff3dc] to-transparent blur-[3px]" />
        </div>

        {/* The medallion: the only thing on the doors. It is also the keyboard
            control (Enter or Space); a click anywhere on the doors does the same. */}
        <div className="ge-content pointer-events-none absolute inset-0 flex items-center justify-center px-6 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
          <p id="ge-hint" className="sr-only">
            Select the emblem, or tap anywhere on the doors, to open them. Press Escape to go straight in.
          </p>
          <button
            ref={button}
            type="button"
            aria-label="Open the doors and enter Evermory"
            className="ge-medallion hero-in group pointer-events-auto relative aspect-square w-[min(60vw,15.5rem)] cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-champagne sm:w-[min(34vh,17.5rem)]"
            style={{ "--d": "200ms" } as CSSProperties}
          >
            {/* a soft halo that breathes slowly */}
            <span aria-hidden className="ge-halo absolute -inset-[14%] rounded-full bg-[radial-gradient(closest-side,rgb(197_170_133/0.22),transparent)]" />
            <span className="absolute inset-0 transition-transform duration-500 ease-[var(--ease-soft)] group-hover:scale-[1.025]">
              <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_38%,#5c0b1b,#440512_55%,#2b030c)] shadow-[0_18px_44px_-20px_rgb(0_0_0/0.7),inset_0_0_0_1px_rgb(197_170_133/0.75)]" />
              <svg aria-hidden viewBox="0 0 200 200" className="absolute inset-0 h-full w-full text-champagne">
                <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="0.6" />
                <circle cx="100" cy="100" r="86" fill="none" stroke="currentColor" strokeOpacity="0.65" strokeWidth="0.8" strokeDasharray="0.6 3.2" strokeLinecap="round" />
              </svg>
              <Monogram className="absolute left-1/2 top-1/2 h-[58%] w-[69%] -translate-x-1/2 -translate-y-1/2 text-ivory [filter:drop-shadow(0_0_10px_rgb(247_237_221/0.22))]" />
            </span>
          </button>
        </div>
      </div>
    </>
  );
}
