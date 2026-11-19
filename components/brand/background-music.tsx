"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// Background piano music for the marketing site. It starts when a visitor
// opens the Grand Entrance doors (a click or tap, so browsers allow sound),
// fades in softly, loops a 10-minute track with a fade over the seam, and
// carries on while the visitor moves between marketing pages. A small round
// button in the corner pauses and resumes it; the choice is remembered for the
// session. It never plays on guest event pages, the demo event or the
// organiser dashboard.
//
// Volume goes through Web Audio, because phones (iOS) ignore audio.volume.

export const MUSIC = {
  src: "/sounds/background-music.mp3",
  /** Playback volume, 0 to 1. Kept low: it is background music. */
  volume: 0.32,
  /** Seconds to fade in when it starts. */
  fadeIn: 3.5,
  /** Seconds of fade out and back in where the track loops. */
  loopFade: 3,
  storageKey: "evermory:music",
  /** Fired by the Grand Entrance when the doors open. */
  startEvent: "evermory:doors-open",
};

/** Pages where the music may play. */
const MARKETING = ["/faq", "/add-ons", "/order", "/themes", "/demo"];
const isMarketing = (path: string) => path === "/" || MARKETING.some((p) => path === p || path.startsWith(`${p}/`));

type Pref = "on" | "off" | null;
function readPref(): Pref {
  try {
    return sessionStorage.getItem(MUSIC.storageKey) as Pref;
  } catch {
    return null;
  }
}
function savePref(value: "on" | "off") {
  try {
    sessionStorage.setItem(MUSIC.storageKey, value);
  } catch {
    /* private mode: nothing to remember */
  }
}
const noSubscribe = () => () => {};

export function BackgroundMusic() {
  const pathname = usePathname();
  const audio = useRef<HTMLAudioElement | null>(null);
  const graph = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
  const resumeOnReturn = useRef(false);
  const pauseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  // A visitor who already entered this session sees the button (paused) after a refresh.
  const hadMusic = useSyncExternalStore(noSubscribe, () => readPref() !== null, () => false);
  const onMarketing = isMarketing(pathname);

  const ramp = (to: number, seconds: number) => {
    const g = graph.current;
    if (!g) {
      if (audio.current) audio.current.volume = to;
      return;
    }
    const t = g.ctx.currentTime;
    g.gain.gain.cancelScheduledValues(t);
    g.gain.gain.setValueAtTime(g.gain.gain.value, t);
    g.gain.gain.linearRampToValueAtTime(to, t + seconds);
  };

  /** Starts or resumes playback. Must run inside a click or tap. */
  const play = () => {
    if (pauseTimer.current) clearTimeout(pauseTimer.current);
    let el = audio.current;
    if (!el) {
      el = new Audio(MUSIC.src);
      el.loop = true;
      el.preload = "auto";
      audio.current = el;
      // Fade across the loop seam: down before the end, back up after it wraps.
      let last = 0;
      el.addEventListener("timeupdate", () => {
        const now = el!.currentTime;
        const left = el!.duration - now;
        if (left < MUSIC.loopFade && left > 0 && !el!.paused) ramp(0, Math.max(0.2, left - 0.1));
        if (now < last - 1 && !el!.paused) ramp(MUSIC.volume, MUSIC.loopFade);
        last = now;
      });
      try {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (Ctor) {
          const ctx = new Ctor();
          const gain = ctx.createGain();
          gain.gain.value = 0;
          ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination);
          graph.current = { ctx, gain };
        }
      } catch {
        graph.current = null;
      }
    }
    void graph.current?.ctx.resume();
    if (!graph.current) el.volume = 0;
    ramp(MUSIC.volume, MUSIC.fadeIn);
    el.play()
      .then(() => {
        setPlaying(true);
        setStarted(true);
      })
      // Blocked by the browser: show the button (paused) so the visitor can start it.
      .catch(() => {
        setPlaying(false);
        setStarted(true);
      });
    savePref("on");
  };

  const pause = (remember = true) => {
    const el = audio.current;
    if (!el) return;
    ramp(0, 0.6);
    pauseTimer.current = setTimeout(() => el.pause(), 650);
    setPlaying(false);
    if (remember) savePref("off");
  };

  // The doors open: start the music.
  useEffect(() => {
    const onStart = () => play();
    window.addEventListener(MUSIC.startEvent, onStart);
    return () => window.removeEventListener(MUSIC.startEvent, onStart);
  });

  // Leaving the marketing pages pauses the music; coming back resumes it.
  useEffect(() => {
    if (!onMarketing && playing) {
      resumeOnReturn.current = true;
      pause(false);
    } else if (onMarketing && resumeOnReturn.current && audio.current) {
      resumeOnReturn.current = false;
      play();
    }
    // Only route changes should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onMarketing]);

  // Stop everything when the page goes away.
  useEffect(
    () => () => {
      audio.current?.pause();
      void graph.current?.ctx.close();
    },
    [],
  );

  if (!onMarketing || !(started || hadMusic)) return null;

  return (
    <button
      type="button"
      onClick={() => (playing ? pause() : play())}
      aria-pressed={playing}
      aria-label={playing ? "Pause background music" : "Play background music"}
      title={playing ? "Pause music" : "Play music"}
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-[90] inline-flex size-12 items-center justify-center rounded-full bg-burgundy text-ivory shadow-[0_12px_28px_-12px_rgb(43_3_12/0.7)] ring-1 ring-champagne/60 transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-wine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne"
    >
      {/* three bars that dance while music plays, and rest flat when paused */}
      <span aria-hidden className="flex h-4 items-end gap-[3px]">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`music-bar w-[3px] rounded-full bg-current ${playing ? "is-playing" : ""}`}
            style={{ animationDelay: `${i * -0.35}s`, height: playing ? undefined : `${[45, 70, 35][i]}%` }}
          />
        ))}
      </span>
      {!playing && <span aria-hidden className="absolute h-[2px] w-6 rotate-[-40deg] rounded-full bg-champagne" />}
    </button>
  );
}
