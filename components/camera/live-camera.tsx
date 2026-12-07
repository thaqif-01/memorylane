"use client";

import { CalendarDays, Camera, CameraOff, Check, Loader2, RotateCcw, ShieldCheck, SwitchCamera, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { drawDateStamp } from "@/lib/camera/date-stamp";
import { DEFAULT_LOOK_ID, getLook, LOOKS } from "@/lib/camera/filters";
import { coverCrop, createRenderer, type Renderer } from "@/lib/camera/renderer";

// A full-screen film camera: the phone's camera, live, with a look applied
// while the guest frames the shot. The result is an ordinary JPEG File, so it
// goes through the same frames and upload path as any other photo.
//
// Everything happens in the browser. Video frames never leave the device; only
// the photo the guest chooses to share is uploaded, as before.

/** Width divided by height of the viewfinder and the saved photo. */
const ASPECT = 3 / 4;
/** Longest side of the saved photo. */
const MAX_EDGE = 1920;

type Status = "starting" | "live" | "denied" | "unavailable" | "busy";
type Facing = "user" | "environment";

/** What the guest last chose, kept while the page stays open so a second shot starts where the first ended. */
const remembered = { look: DEFAULT_LOOK_ID, stamp: true };

export function LiveCamera({
  onClose,
  onCapture,
  onFallback,
}: {
  onClose: () => void;
  /** Called with the finished photo when the guest taps "Use photo". */
  onCapture: (file: File) => void;
  /** Open the phone's own camera app instead (when a live camera isn't possible). */
  onFallback: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const glRef = useRef<HTMLCanvasElement>(null);
  const stampRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const captureRef = useRef<Renderer | null>(null);

  const [facing, setFacing] = useState<Facing>("environment");
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<Status>("starting");
  const [mirrored, setMirrored] = useState(false);
  const [cameraCount, setCameraCount] = useState(0);
  const [lookId, setLookId] = useState(remembered.look);
  const [stamp, setStamp] = useState(remembered.stamp);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [shot, setShot] = useState<{ file: File; url: string } | null>(null);
  const [flash, setFlash] = useState(false);
  const [capturing, setCapturing] = useState(false);

  const look = getLook(lookId);
  // The render loop reads these without restarting every time they change.
  const lookRef = useRef(look);
  const mirrorRef = useRef(mirrored);
  useEffect(() => {
    lookRef.current = look;
    mirrorRef.current = mirrored;
    remembered.look = lookId;
    remembered.stamp = stamp;
  });

  // Open as a modal dialog: it traps focus and closes with Escape.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // Start the camera. Closing, flipping or retrying stops the old stream first.
  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | null = null;
    const video = videoRef.current;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        // An insecure page, or a browser inside another app that blocks the camera.
        setStatus("unavailable");
        return;
      }
      try {
        // 1920 x 1440 (4:3) comes out as a 3:4 portrait frame on a phone held upright.
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1440 } },
        });
        if (cancelled || !video) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const settings = stream.getVideoTracks()[0]?.getSettings();
        // A front camera, or a laptop webcam, is shown mirrored like a mirror; the back camera is not.
        const isFront = settings?.facingMode ? settings.facingMode === "user" : facing === "user" || !window.matchMedia("(pointer: coarse)").matches;
        video.srcObject = stream;
        await video.play();
        if (cancelled) return;
        const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
        if (cancelled) return;
        setCameraCount(devices.filter((d) => d.kind === "videoinput").length);
        setMirrored(isFront);
        setStatus("live");
      } catch (error) {
        if (cancelled) return;
        const name = error instanceof DOMException ? error.name : "";
        if (name === "NotAllowedError" || name === "SecurityError") setStatus("denied");
        else if (name === "NotReadableError" || name === "AbortError") setStatus("busy");
        else setStatus("unavailable");
      }
    }
    void start();

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
      if (video) video.srcObject = null;
    };
  }, [facing, attempt]);

  // iPhones stop the camera when the app is in the background; start it again on return.
  useEffect(() => {
    if (status !== "live") return;
    const onVisible = () => {
      if (document.hidden) return;
      const tracks = (videoRef.current?.srcObject as MediaStream | null)?.getVideoTracks() ?? [];
      if (tracks.length === 0 || tracks.every((t) => t.readyState === "ended")) {
        setStatus("starting");
        setAttempt((n) => n + 1);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [status]);

  // Size the picture to the viewfinder, at screen resolution but never more than needed.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const measure = () => {
      const rect = frame.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const scale = Math.min(1, 1100 / (Math.max(rect.width, rect.height) * dpr));
      setSize({ w: Math.round(rect.width * dpr * scale), h: Math.round(rect.height * dpr * scale) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  // The live picture: draw each video frame through the shader.
  useEffect(() => {
    if (status !== "live" || shot || size.w === 0) return;
    const canvas = glRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    // One renderer per canvas: a canvas can't get a second WebGL context.
    const renderer = (rendererRef.current ??= createRenderer(canvas));
    if (!renderer) {
      const id = requestAnimationFrame(() => setStatus("unavailable"));
      return () => cancelAnimationFrame(id);
    }
    renderer.setSize(size.w, size.h);

    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (video.readyState < 2 || !video.videoWidth || now - last < 30) return;
      last = now;
      // The grain shifts about eleven times a second, like film moving past the gate.
      const seed = Math.floor(now / 90) % 997;
      renderer.render(video, video.videoWidth, video.videoHeight, lookRef.current, { mirror: mirrorRef.current, seed, aspect: ASPECT });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status, shot, size]);

  // The date stamp sits on its own layer above the picture.
  useEffect(() => {
    const canvas = stampRef.current;
    if (!canvas || size.w === 0) return;
    canvas.width = size.w;
    canvas.height = size.h;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, size.w, size.h);
    if (ctx && stamp) drawDateStamp(ctx, size.w, size.h);
  }, [stamp, size]);

  // Free the GPU and any unsaved photo when the camera closes.
  const shotRef = useRef(shot);
  useEffect(() => {
    shotRef.current = shot;
  }, [shot]);
  useEffect(
    () => () => {
      rendererRef.current?.destroy();
      rendererRef.current = null;
      captureRef.current?.destroy();
      captureRef.current = null;
      if (shotRef.current) URL.revokeObjectURL(shotRef.current.url);
    },
    [],
  );

  function flip() {
    setStatus("starting");
    setFacing((f) => (f === "user" ? "environment" : "user"));
  }

  function retry() {
    setStatus("starting");
    setAttempt((n) => n + 1);
  }

  /** Draw the current frame again at full size, with the same look, and keep it as a JPEG. */
  async function takePhoto() {
    const video = videoRef.current;
    if (!video || status !== "live" || !video.videoWidth || capturing) return;
    setCapturing(true);
    try {
      await saveFrame(video);
    } finally {
      setCapturing(false);
    }
  }

  async function saveFrame(video: HTMLVideoElement) {
    const crop = coverCrop(video.videoWidth, video.videoHeight, ASPECT);
    const cropW = crop.w * video.videoWidth;
    const cropH = crop.h * video.videoHeight;
    const scale = Math.min(1, MAX_EDGE / Math.max(cropW, cropH));
    const w = Math.round(cropW * scale);
    const h = Math.round(cropH * scale);

    // The full-size renderer is made once and reused: starting a graphics context is the slow part.
    let renderer = captureRef.current;
    if (!renderer) {
      renderer = createRenderer(document.createElement("canvas"), { preserveDrawingBuffer: true });
      if (!renderer) return;
      captureRef.current = renderer;
    }
    renderer.setSize(w, h);
    renderer.render(video, video.videoWidth, video.videoHeight, look, { mirror: mirrored, seed: Math.floor(Math.random() * 997), aspect: ASPECT });

    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(renderer.canvas, 0, 0);
    // Drawn after the picture is flipped, so the numbers always read the right way round.
    if (stamp) drawDateStamp(ctx, w, h);

    const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, "image/jpeg", 0.9));
    if (!blob) return;
    const file = new File([blob], `evermory-${Date.now()}.jpg`, { type: "image/jpeg" });
    setShot({ file, url: URL.createObjectURL(file) });
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFlash(true);
      window.setTimeout(() => setFlash(false), 140);
    }
  }

  function retake() {
    if (shot) URL.revokeObjectURL(shot.url);
    setShot(null);
  }

  function usePhoto() {
    if (!shot) return;
    onCapture(shot.file);
    onClose();
  }

  function useOwnCamera() {
    // Called straight from the tap, so the browser lets it open the camera app.
    onFallback();
    onClose();
  }

  const problem = status === "denied" || status === "unavailable" || status === "busy";

  return (
    <dialog
      ref={dialogRef}
      aria-label="Camera"
      // Escape: let the parent remove the camera, which switches it off.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-black p-0 text-white backdrop:bg-black"
    >
      <div className="mx-auto flex h-dvh w-full max-w-xl flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between px-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera"
            className="inline-flex size-11 items-center justify-center rounded-full hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X className="size-6" aria-hidden />
          </button>
          <p className="font-serif text-lg tracking-wide text-white/90">{shot ? "Your photo" : look.name}</p>
          <span className="size-11" aria-hidden />
        </header>

        <div className="flex min-h-0 flex-1 items-center justify-center px-3">
          <div
            ref={frameRef}
            className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-neutral-900"
            style={{ width: "min(100%, calc((100dvh - 15rem) * 0.75))" }}
          >
            {/* The video is only the source: the shader draws what the guest sees. */}
            <video ref={videoRef} playsInline muted autoPlay aria-hidden className="pointer-events-none absolute inset-0 size-full object-cover opacity-0" />
            <canvas ref={glRef} className={`absolute inset-0 size-full ${status === "live" ? "" : "invisible"}`} />
            <canvas ref={stampRef} aria-hidden className={`pointer-events-none absolute inset-0 size-full ${status === "live" && !shot ? "" : "invisible"}`} />

            {shot && (
              // A local object URL, so it can't go through the image optimiser.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shot.url} alt="The photo you just took, with your chosen look" className="absolute inset-0 size-full object-cover" />
            )}

            {status === "starting" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center" role="status">
                <Loader2 className="size-7 animate-spin text-white/80" aria-hidden />
                <p className="font-serif text-xl">Opening your camera…</p>
                <p className="flex items-center gap-1.5 text-sm text-white/70">
                  <ShieldCheck className="size-4 shrink-0" aria-hidden /> Nothing is recorded. The picture stays on your phone.
                </p>
              </div>
            )}

            {problem && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-7 text-center" role="alert">
                <CameraOff className="size-8 text-white/80" aria-hidden />
                <div>
                  <p className="font-serif text-xl">
                    {status === "denied" ? "Camera access is off" : status === "busy" ? "The camera is busy" : "A live camera isn't available here"}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">
                    {status === "denied"
                      ? "Allow the camera for this site in your browser settings, then try again. Or use your phone's own camera."
                      : status === "busy"
                        ? "Another app may be using it. Close it and try again, or use your phone's own camera."
                        : "Some browsers, such as those inside other apps, can't open it. Your phone's own camera works instead."}
                  </p>
                </div>
                <div className="flex w-full max-w-xs flex-col gap-2.5">
                  <button type="button" onClick={useOwnCamera} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 font-semibold text-black">
                    <Camera className="size-4" aria-hidden /> Use my phone&apos;s camera
                  </button>
                  {status !== "unavailable" && (
                    <button type="button" onClick={retry} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/40 px-5 font-semibold">
                      <RotateCcw className="size-4" aria-hidden /> Try again
                    </button>
                  )}
                </div>
              </div>
            )}

            <div aria-hidden className={`pointer-events-none absolute inset-0 bg-white transition-opacity duration-150 ${flash ? "opacity-80" : "opacity-0"}`} />
          </div>
        </div>

        <footer className="shrink-0 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          {shot ? (
            <div className="mx-auto grid max-w-sm grid-cols-2 gap-3 pb-1 pt-2">
              <button type="button" onClick={retake} className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-white/40 font-semibold hover:bg-white/10">
                <RotateCcw className="size-4" aria-hidden /> Retake
              </button>
              <button type="button" onClick={usePhoto} className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-white font-semibold text-black hover:bg-white/90">
                <Check className="size-4" aria-hidden /> Use photo
              </button>
            </div>
          ) : (
            <>
              <p className="sr-only" aria-live="polite">
                {look.name} look
              </p>
              <div role="group" aria-label="Looks" className="-mx-3 flex snap-x gap-2.5 overflow-x-auto px-3 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {LOOKS.map((option) => {
                  const selected = option.id === lookId;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setLookId(option.id)}
                      className="flex min-h-16 w-[4.4rem] shrink-0 snap-start flex-col items-center gap-1.5 rounded-xl px-1 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <span
                        aria-hidden
                        className={`size-9 rounded-full border-2 transition-[border-color,transform] duration-200 ${selected ? "scale-110 border-white" : "border-white/25"}`}
                        style={{ background: `linear-gradient(135deg, ${option.swatch[0]}, ${option.swatch[1]})` }}
                      />
                      <span className={`text-center text-[0.7rem] font-semibold leading-tight ${selected ? "text-white" : "text-white/65"}`}>{option.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mx-auto grid max-w-sm grid-cols-[1fr_auto_1fr] items-center pt-1">
                <button
                  type="button"
                  onClick={() => setStamp((on) => !on)}
                  aria-pressed={stamp}
                  className={`inline-flex min-h-11 items-center gap-1.5 justify-self-start rounded-full px-3.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    stamp ? "bg-[#ff9330] text-black" : "border border-white/35 text-white/80"
                  }`}
                >
                  <CalendarDays className="size-4" aria-hidden /> Date
                </button>
                <button
                  type="button"
                  onClick={takePhoto}
                  disabled={status !== "live" || capturing}
                  aria-label="Take photo"
                  aria-busy={capturing}
                  className="inline-flex size-[4.5rem] items-center justify-center rounded-full border-4 border-white transition-transform duration-150 active:scale-95 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  <span className="flex size-[3.25rem] items-center justify-center rounded-full bg-white">
                    {capturing && <Loader2 className="size-5 animate-spin text-black" aria-hidden />}
                  </span>
                </button>
                {cameraCount > 1 ? (
                  <button
                    type="button"
                    onClick={flip}
                    aria-label="Switch between front and back camera"
                    className="inline-flex size-11 items-center justify-center justify-self-end rounded-full border border-white/35 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <SwitchCamera className="size-5" aria-hidden />
                  </button>
                ) : (
                  <span aria-hidden />
                )}
              </div>
            </>
          )}
        </footer>
      </div>
    </dialog>
  );
}
