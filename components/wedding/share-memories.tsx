"use client";

import { Camera, Check, FlipHorizontal2, ImagePlus, Loader2, Lock, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { createContext, use, useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { isFrontCameraPhoto } from "@/lib/events/exif";
import { FRAMES, type FrameId } from "@/lib/events/frames";
import { CAPTION_MAX, GUEST_NAME_MAX, MAX_PHOTOS_PER_SUBMISSION } from "@/lib/events/limits";
import { renderFramePreviews, submitMemories, type SubmitProgress } from "@/lib/events/upload-client";
import { ACCEPT_ATTRIBUTE, validateImageFile } from "@/lib/image-utils";
import { Floral } from "./floral";

// The live film camera is only loaded when a guest taps "Take a photo".
const LiveCamera = dynamic(() => import("@/components/camera/live-camera").then((m) => m.LiveCamera), { ssr: false });

// "Share Your Memories": one dialog per page, opened from any button on it.
// Mobile first: full screen on phones, a centred sheet on larger screens.

interface ShareContext {
  open: () => void;
  uploadsEnabled: boolean;
  /** Bumps after every successful submission so previews can refresh. */
  version: number;
}

const Context = createContext<ShareContext | null>(null);

export function useShareMemories() {
  const value = use(Context);
  if (!value) throw new Error("useShareMemories must be used inside ShareMemoriesProvider");
  return value;
}

export function ShareMemoriesProvider({
  slug,
  uploadsEnabled,
  albumHref,
  children,
}: {
  slug: string;
  uploadsEnabled: boolean;
  albumHref: string;
  children: ReactNode;
}) {
  const [isOpen, setOpen] = useState(false);
  const [version, setVersion] = useState(0);
  const open = useCallback(() => setOpen(true), []);

  return (
    <Context value={{ open, uploadsEnabled, version }}>
      {children}
      {uploadsEnabled && (
        <ShareDialog
          slug={slug}
          albumHref={albumHref}
          open={isOpen}
          onClose={() => setOpen(false)}
          onShared={() => setVersion((v) => v + 1)}
        />
      )}
    </Context>
  );
}

const buttonStyles = {
  primary:
    "bg-bb-ink text-white shadow-[0_10px_30px_-12px_rgb(37_54_74/0.55)] hover:bg-bb-deep disabled:bg-bb-slate/60",
  secondary: "border border-bb-soft bg-white/70 text-bb-ink backdrop-blur-sm hover:border-bb-slate hover:bg-white",
};

export function ShareMemoriesButton({
  variant = "primary",
  className = "",
  children = "Share Your Memories",
}: {
  variant?: keyof typeof buttonStyles;
  className?: string;
  children?: ReactNode;
}) {
  const { open, uploadsEnabled } = useShareMemories();
  if (!uploadsEnabled) {
    return (
      <p className={`inline-flex min-h-13 items-center justify-center gap-2 px-2 text-sm text-bb-slate ${className}`}>
        <Lock className="size-4" aria-hidden /> New uploads are paused by the couple
      </p>
    );
  }
  return (
    <button
      type="button"
      onClick={open}
      className={`inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full px-8 text-[0.95rem] font-bold tracking-wide transition-colors ${buttonStyles[variant]} ${className}`}
    >
      <Camera className="size-5" aria-hidden />
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------

interface Picked {
  key: string;
  file: File;
  url: string;
  /** Flip left to right before sharing. */
  flip: boolean;
}

const NAME_KEY = "evermory-guest-name";
const PHASE_LABEL: Record<SubmitProgress["phase"], string> = {
  preparing: "Preparing your photos…",
  uploading: "Uploading…",
  saving: "Adding them to the album…",
};

function revokeAll(urls: Record<string, string>) {
  Object.values(urls).forEach((url) => URL.revokeObjectURL(url));
}

function ShareDialog({
  slug,
  albumHref,
  open,
  onClose,
  onShared,
}: {
  slug: string;
  albumHref: string;
  open: boolean;
  onClose: () => void;
  onShared: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const nameId = useId();
  const wishId = useId();
  const galleryInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const abort = useRef<AbortController | null>(null);

  const [picked, setPicked] = useState<Picked[]>([]);
  const [notices, setNotices] = useState<string[]>([]);
  // Remembered from a previous submission on this phone (the input only renders client-side, when open).
  const [name, setName] = useState(() => {
    try {
      return typeof window === "undefined" ? "" : (window.localStorage.getItem(NAME_KEY) ?? "");
    } catch {
      return "";
    }
  });
  const [wish, setWish] = useState("");
  const [progress, setProgress] = useState<SubmitProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<number | null>(null);
  const [frame, setFrame] = useState<FrameId>("none");
  const [previews, setPreviews] = useState<Record<FrameId, string> | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const busy = progress !== null;

  // Frame previews use the guest's first photo, or a stand-in until they pick one.
  const firstFile = picked[0]?.file ?? null;
  const firstFlip = picked[0]?.flip ?? false;
  const previewRef = useRef<Record<FrameId, string> | null>(null);
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    renderFramePreviews(firstFile, 560, firstFlip)
      .then((urls) => {
        if (cancelled) return revokeAll(urls);
        const old = previewRef.current;
        previewRef.current = urls;
        setPreviews(urls);
        if (old) revokeAll(old);
      })
      .catch(() => {
        // Previews are a nicety; the frame is still applied on upload.
      });
    return () => {
      cancelled = true;
    };
  }, [open, firstFile, firstFlip]);
  useEffect(
    () => () => {
      if (previewRef.current) revokeAll(previewRef.current);
    },
    [],
  );

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Free preview memory when the dialog goes away.
  const pickedRef = useRef(picked);
  useEffect(() => {
    pickedRef.current = picked;
  }, [picked]);
  useEffect(() => () => pickedRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  function close() {
    if (busy) return;
    onClose();
    if (done !== null) reset();
  }

  function reset() {
    picked.forEach((p) => URL.revokeObjectURL(p.url));
    setPicked([]);
    setNotices([]);
    setWish("");
    setError(null);
    setDone(null);
    setProgress(null);
  }

  /**
   * `fromCamera`: taken just now with "Take a photo". iPhones save selfies the
   * opposite way round from the mirrored camera screen, so front-camera shots
   * start flipped to match what the guest saw. Gallery photos stay as they are.
   */
  async function addFiles(list: FileList | File[] | null, fromCamera = false) {
    if (!list || list.length === 0) return;
    const files = Array.from(list);
    const room = MAX_PHOTOS_PER_SUBMISSION - picked.length;
    const problems: string[] = [];
    const accepted: File[] = [];
    for (const file of files) {
      if (accepted.length >= room) {
        problems.push(`You can share up to ${MAX_PHOTOS_PER_SUBMISSION} photos at a time. Send the rest in another round.`);
        break;
      }
      const problem = validateImageFile(file);
      if (problem) problems.push(`${file.name}: ${problem}`);
      else accepted.push(file);
    }
    const flips = fromCamera ? await Promise.all(accepted.map(isFrontCameraPhoto)) : accepted.map(() => false);
    const added = accepted.map((file, i) => ({
      key: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`,
      file,
      url: URL.createObjectURL(file),
      flip: flips[i],
    }));
    setPicked((current) => [...current, ...added].slice(0, MAX_PHOTOS_PER_SUBMISSION));
    setNotices(problems);
    setError(null);
  }

  function toggleFlip(key: string) {
    setPicked((current) => current.map((p) => (p.key === key ? { ...p, flip: !p.flip } : p)));
  }

  function remove(key: string) {
    setPicked((current) => {
      const target = current.find((p) => p.key === key);
      if (target) URL.revokeObjectURL(target.url);
      return current.filter((p) => p.key !== key);
    });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const guestName = name.trim();
    if (picked.length === 0) return setError("Please choose at least one photo.");
    if (!guestName) return setError("Please add your name so the couple knows who shared these.");

    setError(null);
    setProgress({ phase: "preparing", fraction: 0 });
    abort.current = new AbortController();
    try {
      window.localStorage.setItem(NAME_KEY, guestName);
    } catch {
      // Not important.
    }
    try {
      const saved = await submitMemories(
        slug,
        { files: picked.map((p) => p.file), flips: picked.map((p) => p.flip), guestName, caption: wish.trim(), frame },
        setProgress,
        abort.current.signal,
      );
      setDone(saved);
      onShared();
    } catch (err) {
      setError(
        err instanceof DOMException && err.name === "AbortError"
          ? "Upload cancelled. Your photos weren't shared."
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
      );
    } finally {
      setProgress(null);
      abort.current = null;
    }
  }

  const percent = progress ? Math.round(progress.fraction * 100) : 0;

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      className="bb-dialog bb-theme m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-bb-mist p-0 text-bb-ink sm:m-auto sm:h-auto sm:max-h-[92dvh] sm:max-w-xl sm:rounded-3xl sm:shadow-2xl"
    >
      {open && (
        <div className="relative flex h-full max-h-[inherit] flex-col">
          <header className="relative flex items-center justify-between gap-4 overflow-clip border-b border-bb-line px-5 py-4">
            <Floral name="divider" sizes="200px" className="absolute -right-10 top-1 w-48 opacity-70" />
            <h2 id={titleId} className="relative font-wedding text-[1.7rem] font-medium leading-tight">
              {done !== null ? "Thank you" : "Share Your Memories"}
            </h2>
            <button
              type="button"
              onClick={close}
              disabled={busy}
              aria-label="Close"
              className="relative -mr-2 inline-flex size-11 items-center justify-center rounded-full text-bb-slate transition-colors hover:bg-bb-sky hover:text-bb-ink disabled:opacity-40"
            >
              <X className="size-5" />
            </button>
          </header>

          {done !== null ? (
            <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-12 text-center">
              <span className="inline-flex size-16 items-center justify-center rounded-full bg-bb-sky text-bb-ink">
                <Check className="size-8" aria-hidden />
              </span>
              <p className="mt-6 font-wedding text-3xl leading-snug">
                {done === 1 ? "Your photo is" : `Your ${done} photos are`} in the album
              </p>
              <p className="mt-3 max-w-xs text-bb-slate">Thank you, {name.trim()}. The couple will treasure every one.</p>
              <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
                <Link href={albumHref} onClick={() => { onClose(); reset(); }} className="inline-flex min-h-13 items-center justify-center rounded-full bg-bb-ink px-6 font-bold text-white hover:bg-bb-deep">
                  View the album
                </Link>
                <button type="button" onClick={reset} className="inline-flex min-h-13 items-center justify-center rounded-full border border-bb-soft bg-white px-6 font-bold text-bb-ink hover:border-bb-slate">
                  Share more photos
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col" noValidate>
              <div className="flex-1 space-y-7 overflow-y-auto px-5 pb-6 pt-5">
                <fieldset disabled={busy}>
                  <legend className="text-sm font-bold uppercase tracking-[0.18em] text-bb-slate">Your photos</legend>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => galleryInput.current?.click()}
                      className="flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-bb-soft bg-white px-3 py-4 text-center font-bold text-bb-ink transition-colors hover:border-bb-slate hover:bg-bb-sky/40"
                    >
                      <ImagePlus className="size-6 text-bb-slate" aria-hidden />
                      Choose photos
                    </button>
                    <button
                      type="button"
                      onClick={() => setCameraOpen(true)}
                      className="flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-bb-soft bg-white px-3 py-4 text-center font-bold text-bb-ink transition-colors hover:border-bb-slate hover:bg-bb-sky/40"
                    >
                      <Camera className="size-6 text-bb-slate" aria-hidden />
                      Take a photo
                    </button>
                  </div>
                  <input ref={galleryInput} type="file" accept={ACCEPT_ATTRIBUTE} multiple hidden onChange={(e) => { void addFiles(e.target.files); e.target.value = ""; }} />
                  <input ref={cameraInput} type="file" accept={ACCEPT_ATTRIBUTE} capture="environment" hidden onChange={(e) => { void addFiles(e.target.files, true); e.target.value = ""; }} />
                  <p className="mt-2.5 text-sm text-bb-slate">
                    JPG, PNG or WebP, up to 10 MB each. Up to {MAX_PHOTOS_PER_SUBMISSION} photos at a time.
                  </p>

                  {notices.length > 0 && (
                    <ul className="mt-3 space-y-1 rounded-xl bg-[#fdf1ef] px-4 py-3 text-sm text-[#8a2f25]" role="alert">
                      {notices.map((n) => (
                        <li key={n}>{n}</li>
                      ))}
                    </ul>
                  )}

                  {picked.length > 0 && (
                    <>
                      <p className="mt-5 text-sm font-bold text-bb-ink">
                        {picked.length} {picked.length === 1 ? "photo" : "photos"} selected
                      </p>
                      <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {picked.map((p, i) => (
                          <li key={p.key} className="relative aspect-square overflow-hidden rounded-xl bg-bb-sky">
                            {/* Local blob preview; next/image can't optimise object URLs. */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={p.url}
                              alt={`Selected photo ${i + 1}`}
                              className={`size-full object-cover transition-transform duration-300 ${p.flip ? "-scale-x-100" : ""}`}
                            />
                            <button
                              type="button"
                              onClick={() => remove(p.key)}
                              aria-label={`Remove photo ${i + 1}`}
                              className="absolute right-1 top-1 inline-flex size-9 items-center justify-center rounded-full bg-bb-ink/75 text-white backdrop-blur-sm hover:bg-bb-ink"
                            >
                              <X className="size-4" aria-hidden />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleFlip(p.key)}
                              aria-pressed={p.flip}
                              aria-label={`Flip photo ${i + 1}`}
                              className={`absolute bottom-1 left-1 inline-flex size-9 items-center justify-center rounded-full backdrop-blur-sm transition-colors ${p.flip ? "bg-white text-bb-ink" : "bg-bb-ink/75 text-white hover:bg-bb-ink"}`}
                            >
                              <FlipHorizontal2 className="size-4" aria-hidden />
                            </button>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-2 text-xs text-bb-slate">
                        Selfies taken here are saved the way you saw them on screen. Tap{" "}
                        <FlipHorizontal2 className="inline size-3.5 align-[-2px]" aria-label="flip" /> to flip any photo.
                      </p>
                    </>
                  )}
                </fieldset>

                <fieldset disabled={busy}>
                  <legend className="text-sm font-bold uppercase tracking-[0.18em] text-bb-slate">Choose a frame</legend>
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {FRAMES.map((option) => {
                      const selected = option.id === frame;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setFrame(option.id)}
                          className={`flex flex-col items-center gap-1.5 rounded-2xl p-1.5 transition-colors ${selected ? "bg-white ring-2 ring-bb-slate" : "hover:bg-white/70"}`}
                        >
                          <span className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-xl bg-bb-sky/60">
                            {previews ? (
                              // eslint-disable-next-line @next/next/no-img-element -- local canvas preview
                              <img src={previews[option.id]} alt="" className="max-h-full max-w-full object-contain" />
                            ) : (
                              <Loader2 className="size-4 animate-spin text-bb-slate" aria-hidden />
                            )}
                            {selected && (
                              <span className="absolute right-1 top-1 inline-flex size-5 items-center justify-center rounded-full bg-bb-ink text-white">
                                <Check className="size-3" aria-hidden />
                              </span>
                            )}
                          </span>
                          <span className="text-xs font-bold text-bb-ink">{option.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-sm text-bb-slate">
                    {FRAMES.find((option) => option.id === frame)?.hint}
                    {frame !== "none" && picked.length > 1 ? " Used for all your photos." : ""}
                  </p>
                  {frame !== "none" && previews && (
                    // eslint-disable-next-line @next/next/no-img-element -- local canvas preview
                    <img
                      src={previews[frame]}
                      alt={`Preview of ${picked.length > 0 ? "your photo" : "a photo"} in the ${FRAMES.find((o) => o.id === frame)?.name} frame`}
                      className="mx-auto mt-4 max-h-80 w-auto max-w-[78%] rounded-md shadow-[0_18px_40px_-22px_rgb(37_54_74/0.55)]"
                    />
                  )}
                </fieldset>

                <fieldset disabled={busy} className="space-y-5">
                  <div>
                    <label htmlFor={nameId} className="text-sm font-bold uppercase tracking-[0.18em] text-bb-slate">
                      Your name
                    </label>
                    <input
                      id={nameId}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={GUEST_NAME_MAX}
                      autoComplete="name"
                      required
                      placeholder="e.g. Auntie Rosnah"
                      className="mt-2 block h-13 w-full rounded-xl border border-bb-line bg-white px-4 text-base text-bb-ink placeholder:text-bb-slate/60 focus:border-bb-slate focus:outline-none focus:ring-2 focus:ring-bb-sky"
                    />
                  </div>
                  <div>
                    <label htmlFor={wishId} className="text-sm font-bold uppercase tracking-[0.18em] text-bb-slate">
                      A caption or wish <span className="font-normal normal-case tracking-normal">(optional)</span>
                    </label>
                    <textarea
                      id={wishId}
                      value={wish}
                      onChange={(e) => setWish(e.target.value)}
                      maxLength={CAPTION_MAX}
                      rows={3}
                      placeholder="Congratulations! Wishing you a lifetime of happiness…"
                      className="mt-2 block w-full resize-none rounded-xl border border-bb-line bg-white px-4 py-3 text-base leading-relaxed text-bb-ink placeholder:text-bb-slate/60 focus:border-bb-slate focus:outline-none focus:ring-2 focus:ring-bb-sky"
                    />
                    <p className="mt-1 text-right text-xs text-bb-slate">
                      {wish.length}/{CAPTION_MAX}
                    </p>
                  </div>
                </fieldset>
              </div>

              <div className="border-t border-bb-line bg-white/80 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 backdrop-blur">
                {error && (
                  <p role="alert" className="mb-3 text-sm font-bold text-[#8a2f25]">
                    {error}
                  </p>
                )}
                {progress ? (
                  <div role="status" aria-live="polite">
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span className="flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin" aria-hidden />
                        {PHASE_LABEL[progress.phase]}
                      </span>
                      <span>{percent}%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-bb-sky" aria-hidden>
                      <div className="h-full rounded-full bg-bb-slate transition-[width] duration-300" style={{ width: `${percent}%` }} />
                    </div>
                    <button type="button" onClick={() => abort.current?.abort()} className="mt-3 w-full py-2 text-sm font-bold text-bb-slate underline-offset-4 hover:underline">
                      Cancel upload
                    </button>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="inline-flex min-h-13 w-full items-center justify-center rounded-full bg-bb-ink px-6 text-base font-bold text-white transition-colors hover:bg-bb-deep"
                  >
                    {picked.length > 1 ? `Share ${picked.length} photos` : "Share my memory"}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      )}

      {cameraOpen && (
        <LiveCamera
          onClose={() => setCameraOpen(false)}
          // Already the way the guest saw it on screen, so it needs no selfie flip.
          onCapture={(file) => void addFiles([file])}
          // If a live camera isn't possible, open the phone's own camera app instead.
          onFallback={() => cameraInput.current?.click()}
        />
      )}
    </dialog>
  );
}
