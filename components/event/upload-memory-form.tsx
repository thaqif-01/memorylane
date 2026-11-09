"use client";

import { AlertCircle, ArrowLeft, Camera, CheckCircle2, ImagePlus, Images, Loader2, Lock, RefreshCw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type DragEvent, type FormEvent } from "react";
import { EvermoryEmblem } from "@/components/layout/logo";
import { Botanical } from "@/components/ui/botanical";
import { Button, ButtonLink } from "@/components/ui/button";
import { DemoBadge, DemoNotice } from "@/components/ui/demo-badge";
import { demoActions, useDemoState } from "@/lib/demo-store";
import { formatEventDate } from "@/lib/format";
import {
  ACCEPT_ATTRIBUTE,
  MAX_UPLOAD_LABEL,
  formatBytes,
  prepareImageForDemo,
  validateImageFile,
} from "@/lib/image-utils";
import { MOMENT_LABELS } from "@/lib/mock-data";
import type { Memory, MemoryMoment } from "@/lib/types";

const CAPTION_LIMIT = 280;
const NAME_LIMIT = 60;

type Status = "idle" | "saving" | "success";

export function UploadMemoryForm() {
  const { event, storageWarning } = useDemoState();
  const cameraInput = useRef<HTMLInputElement>(null);
  const libraryInput = useRef<HTMLInputElement>(null);
  const ids = { caption: useId(), name: useId(), moment: useId(), photo: useId() };

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [captionError, setCaptionError] = useState<string | null>(null);
  const [guestName, setGuestName] = useState("");
  const [moment, setMoment] = useState<MemoryMoment>("candid");
  const [status, setStatus] = useState<Status>("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Memory | null>(null);
  const [dragging, setDragging] = useState(false);

  // Release the previous preview URL whenever it changes or the form unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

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
      const { dataUrl, width, height } = await prepareImageForDemo(file);
      const memory = demoActions.addMemory({
        image: { src: dataUrl, width, height, alt: trimmed },
        caption: trimmed,
        guestName: guestName.trim(),
        moment,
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
    setMoment("candid");
    setSaved(null);
    setStatus("idle");
    setFileError(null);
    setCaptionError(null);
    if (cameraInput.current) cameraInput.current.value = "";
    if (libraryInput.current) libraryInput.current.value = "";
  }

  return (
    <div className="flex min-h-dvh flex-col bg-ivory">
      <header className="border-b border-line bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between gap-4 px-5">
          <Link href="/event/demo" className="inline-flex items-center gap-2 text-sm text-ink hover:text-burgundy">
            <ArrowLeft className="size-4" aria-hidden />
            Back to invitation
          </Link>
          <DemoBadge className="text-rosewood" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-20 pt-10">
        <div className="text-center">
          <EvermoryEmblem className="mx-auto size-10 text-rosewood" />
          <p className="mt-4 font-serif text-lg italic text-rosewood">{event.hosts}</p>
          <h1 className="mt-1 font-serif text-[2.4rem] leading-tight sm:text-5xl">
            {status === "success" ? "Thank you for sharing" : "Share your memory"}
          </h1>
          <p className="mt-3 text-muted">{formatEventDate(event.date)}</p>
          <Botanical name="roseSprigDivider" className="mx-auto mt-6 w-40 text-rosewood/70" />
        </div>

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
                      <img src={previewUrl} alt="Preview of your selected photo" className="max-h-[60vh] w-auto object-contain" />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
                      <p className="min-w-0 truncate text-sm text-muted">
                        {file.name} · {formatBytes(file.size)}
                      </p>
                      <Button variant="ghost" size="sm" onClick={() => libraryInput.current?.click()}>
                        <RefreshCw className="size-4" aria-hidden /> Change photo
                      </Button>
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
                      <Button onClick={() => cameraInput.current?.click()} aria-describedby={ids.photo}>
                        <Camera className="size-4" aria-hidden /> Take a photo
                      </Button>
                      <Button variant="secondary" onClick={() => libraryInput.current?.click()} aria-describedby={ids.photo}>
                        <Images className="size-4" aria-hidden /> Choose from device
                      </Button>
                    </div>
                    <p className="mt-4 text-xs text-muted">&ldquo;Take a photo&rdquo; opens your camera on most phones.</p>
                  </div>
                )}
              </div>
              {fileError && (
                <p role="alert" className="mt-2 flex items-center gap-1.5 text-sm text-danger">
                  <AlertCircle className="size-4 shrink-0" aria-hidden /> {fileError}
                </p>
              )}
            </fieldset>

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

            <div className="grid gap-6 sm:grid-cols-2">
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
                <label htmlFor={ids.moment} className="font-bold text-burgundy">
                  Which moment?
                </label>
                <select
                  id={ids.moment}
                  value={moment}
                  onChange={(e) => setMoment(e.target.value as MemoryMoment)}
                  className="mt-2 h-12 w-full rounded-xl border border-line bg-card px-4 text-base text-burgundy focus:border-rosewood focus:outline-none focus:ring-2 focus:ring-rosewood/20"
                >
                  {Object.entries(MOMENT_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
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

            <DemoNotice>
              This is a demo. Your photo is resized and kept only in this browser. Nothing is uploaded, and demo
              submissions may disappear when you refresh or clear your browsing data.
            </DemoNotice>
          </form>
        )}
      </main>
    </div>
  );
}
