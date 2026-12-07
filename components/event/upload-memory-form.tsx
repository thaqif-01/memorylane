"use client";

import { AlertCircle, ArrowLeft, Camera, Check, CheckCircle2, ImagePlus, Images, Loader2, Lock, RefreshCw } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type DragEvent, type FormEvent } from "react";
import { backdropClass, TemplatePageHeader, TemplateTopDecor } from "@/components/event/templates";
import { Button, ButtonLink } from "@/components/ui/button";
import { DemoBadge } from "@/components/ui/demo-badge";
import { demoActions, useDemoState } from "@/lib/demo-store";
import { formatEventDate } from "@/lib/format";
import {
  ACCEPT_ATTRIBUTE,
  MAX_UPLOAD_LABEL,
  formatBytes,
  prepareImageForDemo,
  validateImageFile,
} from "@/lib/image-utils";
import { FRAMES, type FrameId } from "@/lib/events/frames";
import { preparePhoto, renderFramePreviews } from "@/lib/events/upload-client";
import type { Memory } from "@/lib/types";

// The live film camera is only loaded when a guest taps "Take a photo".
const LiveCamera = dynamic(() => import("@/components/camera/live-camera").then((m) => m.LiveCamera), { ssr: false });

const CAPTION_LIMIT = 280;
const NAME_LIMIT = 60;

type Status = "idle" | "saving" | "success";

export function UploadMemoryForm() {
  const { event, storageWarning } = useDemoState();
  const cameraInput = useRef<HTMLInputElement>(null);
  const libraryInput = useRef<HTMLInputElement>(null);
  const ids = { caption: useId(), name: useId(), photo: useId(), frame: useId() };

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [captionError, setCaptionError] = useState<string | null>(null);
  const [guestName, setGuestName] = useState("");
  const [frame, setFrame] = useState<FrameId>("none");
  const [framePreviews, setFramePreviews] = useState<Record<FrameId, string> | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Memory | null>(null);
  const [dragging, setDragging] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  // Release the previous preview URL whenever it changes or the form unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // The guest's photo in every frame (a stand-in photo until they choose one).
  useEffect(() => {
    let cancelled = false;
    let made: Record<FrameId, string> | null = null;
    renderFramePreviews(file, 900)
      .then((urls) => {
        if (cancelled) return Object.values(urls).forEach((url) => URL.revokeObjectURL(url));
        made = urls;
        setFramePreviews(urls);
      })
      .catch(() => setFramePreviews(null)); // previews are a nicety; the frame is still applied when sharing
    return () => {
      cancelled = true;
      if (made) Object.values(made).forEach((url) => URL.revokeObjectURL(url));
    };
  }, [file]);

  function acceptFile(next: File | undefined) {
    if (!next) return;
    const error = validateImageFile(next);
    setSubmitError(null);
    if (error) {
      setFileError(error);
      return;
    }
    setFileError(null);
    setFile(next);
    setPreviewUrl(URL.createObjectURL(next));
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    acceptFile(e.dataTransfer.files?.[0]);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = caption.trim();
    let invalid = false;
    if (!file) {
      setFileError("Please choose a photo to share.");
      invalid = true;
    }
    if (!trimmed) {
      setCaptionError("Add a few words to go with your photo.");
      invalid = true;
    } else if (trimmed.length > CAPTION_LIMIT) {
      setCaptionError(`Please keep your caption under ${CAPTION_LIMIT} characters.`);
      invalid = true;
    }
    if (invalid || !file) return;

    setStatus("saving");
    setSubmitError(null);
    try {
      // Draw the chosen frame onto the photo first, so the album shows it.
      const photo = frame === "none" ? file : new File([(await preparePhoto(file, frame)).full], "framed.jpg", { type: "image/jpeg" });
      const { dataUrl, width, height } = await prepareImageForDemo(photo);
      const memory = demoActions.addMemory({
        image: { src: dataUrl, width, height, alt: trimmed },
        caption: trimmed,
        guestName: guestName.trim(),
      });
      setSaved(memory);
      setStatus("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus("idle");
      setSubmitError("We couldn't read that photo. Please try another one, or take a new picture.");
    }
  }

  function reset() {
    setFile(null);
    setPreviewUrl(null);
    setCaption("");
    setGuestName("");
    setFrame("none");
    setSaved(null);
    setStatus("idle");
    setFileError(null);
    setCaptionError(null);
    if (cameraInput.current) cameraInput.current.value = "";
    if (libraryInput.current) libraryInput.current.value = "";
  }

  return (
    <div className={`relative flex min-h-dvh flex-col ${backdropClass(event.templateId)}`}>
      <TemplateTopDecor templateId={event.templateId} />
      <header className="relative border-b border-line bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between gap-4 px-5">
          <Link href="/event/demo" className="inline-flex items-center gap-2 text-sm text-ink hover:text-burgundy">
            <ArrowLeft className="size-4" aria-hidden />
            Back to invitation
          </Link>
          <DemoBadge className="text-rosewood" />
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-2xl flex-1 overflow-x-clip px-5 pb-20 pt-10">
        <TemplatePageHeader
          templateId={event.templateId}
          eyebrow={event.hosts}
          title={status === "success" ? "Thank you for sharing" : "Share your memory"}
          meta={formatEventDate(event.date)}
        />

        {!event.submissionsOpen && status !== "success" ? (
          <div className="mt-10 rounded-2xl border border-line bg-card p-8 text-center">
            <Lock className="mx-auto size-6 text-muted" aria-hidden />
            <h2 className="mt-4 font-serif text-2xl text-burgundy">Submissions are closed</h2>
            <p className="mt-2 text-muted">The hosts are no longer accepting new memories, but the album is still open.</p>
            <ButtonLink href="/event/demo/album" className="mt-6">
              <Images className="size-4" aria-hidden /> View the album
            </ButtonLink>
          </div>
        ) : status === "success" && saved ? (
          <section className="mt-10 animate-fade-up rounded-2xl border border-line bg-card p-6 text-center sm:p-8" aria-live="polite">
            <CheckCircle2 className="mx-auto size-8 text-success" aria-hidden />
            <p className="mt-3 text-lg text-burgundy">
              {saved.guestName ? `Thank you, ${saved.guestName}. ` : "Thank you. "}
              {event.hosts} will treasure this. It&apos;s now in the album.
            </p>
            <figure className="mx-auto mt-6 max-w-xs overflow-hidden rounded-xl border border-line bg-paper text-left">
              <div className="relative bg-champagne" style={{ aspectRatio: `${saved.image.width} / ${saved.image.height}` }}>
                <Image src={saved.image.src} alt={saved.image.alt} fill unoptimized sizes="320px" className="object-cover" />
              </div>
              <figcaption className="p-4 font-serif text-lg italic leading-snug text-burgundy">
                &ldquo;{saved.caption}&rdquo;
              </figcaption>
            </figure>
            {storageWarning && (
              <p className="mt-5 text-sm text-danger">
                Your browser&apos;s demo storage is full, so this photo will only stay until you refresh the page.
              </p>
            )}
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/event/demo/album" size="lg">
                <Images className="size-4" aria-hidden /> View Album
              </ButtonLink>
              <Button variant="secondary" size="lg" onClick={reset}>
                <RefreshCw className="size-4" aria-hidden /> Share another
              </Button>
            </div>
          </section>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-10 space-y-8">
            <fieldset>
              <legend id={ids.photo} className="font-bold text-burgundy">
                Your photo
              </legend>
              <input
                ref={cameraInput}
                type="file"
                accept={ACCEPT_ATTRIBUTE}
                capture="environment"
                className="sr-only"
                tabIndex={-1}
                aria-label="Take a photo with your camera"
                onChange={(e) => acceptFile(e.target.files?.[0])}
              />
              <input
                ref={libraryInput}
                type="file"
                accept={ACCEPT_ATTRIBUTE}
                className="sr-only"
                tabIndex={-1}
                aria-label="Choose a photo from your device"
                onChange={(e) => acceptFile(e.target.files?.[0])}
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={`mt-3 overflow-hidden rounded-2xl border-2 border-dashed transition-colors ${
                  dragging ? "border-rosewood bg-petal/40" : fileError ? "border-danger/50 bg-card" : "border-line bg-card"
                }`}
              >
                {previewUrl && file ? (
                  <div>
                    <div className="relative flex max-h-[60vh] justify-center bg-paper">
                      {/* Object URLs can't go through the image optimiser. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={frame !== "none" && framePreviews ? framePreviews[frame] : previewUrl}
                        alt={frame === "none" ? "Preview of your selected photo" : `Preview of your photo in the ${FRAMES.find((f) => f.id === frame)?.name} frame`}
                        className="max-h-[60vh] w-auto object-contain"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
                      <p className="min-w-0 truncate text-sm text-muted">
                        {file.name} · {formatBytes(file.size)}
                      </p>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => setCameraOpen(true)}>
                          <Camera className="size-4" aria-hidden /> Retake
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => libraryInput.current?.click()}>
                          <RefreshCw className="size-4" aria-hidden /> Change photo
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="px-6 py-10 text-center">
                    <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-petal text-rosewood">
                      <ImagePlus className="size-6" aria-hidden />
                    </span>
                    <p className="mt-4 font-serif text-xl text-burgundy">Add a photo from today</p>
                    <p className="mt-1 text-sm text-muted">
                      JPG, PNG or WebP up to {MAX_UPLOAD_LABEL}
                      <span className="hidden sm:inline"> · or drag a photo here</span>
                    </p>
                    <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                      <Button onClick={() => setCameraOpen(true)} aria-describedby={ids.photo}>
                        <Camera className="size-4" aria-hidden /> Take a photo
                      </Button>
                      <Button variant="secondary" onClick={() => libraryInput.current?.click()} aria-describedby={ids.photo}>
                        <Images className="size-4" aria-hidden /> Choose from device
                      </Button>
                    </div>
                    <p className="mt-4 text-xs text-muted">&ldquo;Take a photo&rdquo; opens a live film camera with looks and a date stamp.</p>
                  </div>
                )}
              </div>
              {fileError && (
                <p role="alert" className="mt-2 flex items-center gap-1.5 text-sm text-danger">
                  <AlertCircle className="size-4 shrink-0" aria-hidden /> {fileError}
                </p>
              )}
            </fieldset>

            <fieldset>
              <legend id={ids.frame} className="font-bold text-burgundy">
                Choose a frame
              </legend>
              <p className="mt-1 text-sm text-muted">
                {file ? "Your photo is shown in each frame." : "Pick one now or after you add your photo."}
              </p>
              <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
                {FRAMES.map((option) => {
                  const selected = option.id === frame;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setFrame(option.id)}
                      className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl p-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood ${
                        selected ? "bg-card ring-2 ring-rosewood" : "hover:bg-card/70"
                      }`}
                    >
                      <span className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-xl bg-petal/50">
                        {framePreviews ? (
                          // Canvas previews (object URLs) can't go through the image optimiser.
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={framePreviews[option.id]} alt="" className="max-h-full max-w-full object-contain" />
                        ) : (
                          <Loader2 className="size-4 animate-spin text-rosewood" aria-hidden />
                        )}
                        {selected && (
                          <span className="absolute right-1 top-1 inline-flex size-5 items-center justify-center rounded-full bg-burgundy text-ivory">
                            <Check className="size-3" aria-hidden />
                          </span>
                        )}
                      </span>
                      <span className="text-center text-xs font-bold leading-tight text-burgundy">{option.name}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-sm text-muted" aria-live="polite">
                {FRAMES.find((option) => option.id === frame)?.hint}
              </p>
            </fieldset>

            <div>
              <label htmlFor={ids.name} className="font-bold text-burgundy">
                Your name <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id={ids.name}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value.slice(0, NAME_LIMIT))}
                autoComplete="name"
                placeholder="e.g. Auntie Rosmah"
                className="mt-2 h-12 w-full rounded-xl border border-line bg-card px-4 text-base text-burgundy placeholder:text-muted/70 focus:border-rosewood focus:outline-none focus:ring-2 focus:ring-rosewood/20"
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor={ids.caption} className="font-bold text-burgundy">
                  Caption
                </label>
                <span className={`text-xs ${caption.length > CAPTION_LIMIT ? "text-danger" : "text-muted"}`}>
                  {caption.length}/{CAPTION_LIMIT}
                </span>
              </div>
              <textarea
                id={ids.caption}
                value={caption}
                onChange={(e) => {
                  setCaption(e.target.value);
                  if (captionError) setCaptionError(null);
                }}
                rows={4}
                maxLength={CAPTION_LIMIT + 40}
                aria-invalid={Boolean(captionError)}
                aria-describedby={captionError ? `${ids.caption}-error` : undefined}
                placeholder="A wish, a memory, the story behind the photo…"
                className={`mt-2 w-full resize-none rounded-xl border bg-card px-4 py-3 text-base leading-relaxed text-burgundy placeholder:text-muted/70 focus:border-rosewood focus:outline-none focus:ring-2 focus:ring-rosewood/20 ${
                  captionError ? "border-danger/60" : "border-line"
                }`}
              />
              {captionError && (
                <p id={`${ids.caption}-error`} role="alert" className="mt-2 flex items-center gap-1.5 text-sm text-danger">
                  <AlertCircle className="size-4 shrink-0" aria-hidden /> {captionError}
                </p>
              )}
            </div>

            {submitError && (
              <p role="alert" className="flex items-center gap-2 rounded-xl bg-danger/8 px-4 py-3 text-sm text-danger">
                <AlertCircle className="size-4 shrink-0" aria-hidden /> {submitError}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={status === "saving"}>
              {status === "saving" ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden /> Adding to the album…
                </>
              ) : (
                "Share Memory"
              )}
            </Button>

            <p className="text-center text-sm text-muted">Demo only: your photo stays in this browser and is never uploaded.</p>
          </form>
        )}
      </main>

      {cameraOpen && (
        <LiveCamera
          onClose={() => setCameraOpen(false)}
          onCapture={acceptFile}
          // If a live camera isn't possible, open the phone's own camera app instead.
          onFallback={() => cameraInput.current?.click()}
        />
      )}
    </div>
  );
}
