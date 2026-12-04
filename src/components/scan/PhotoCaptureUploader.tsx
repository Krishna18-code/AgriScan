"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertCircle,
  Camera,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { compressPlantImage } from "@/lib/image/client-compress";
import type { DiagnosisResult } from "@/lib/gemini/schemas";

const MAX_PHOTOS = 3;

interface SelectedPhoto {
  id: string;
  file: File;
  previewDataUrl: string;
  originalBytes: number;
  compressedBytes: number;
  label: string;
}

interface ScanApiSuccess {
  id: string;
  createdAt: string;
  locale: string;
  diagnosis: DiagnosisResult;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function PhotoCaptureUploader() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("Scan");
  const tCommon = useTranslations("Common");

  const slotHints = [t("angleLeaf"), t("angleWhole"), t("angleFruit")];

  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [stageText, setStageText] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  function stopCameraStream() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }

  async function handleFiles(incomingFiles: FileList | File[]) {
    setErrorMessage(null);

    const fileArray = Array.from(incomingFiles);
    if (fileArray.length === 0) return;

    const remainingSlots = MAX_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setErrorMessage(t("errMaxPhotos"));
      return;
    }

    const toProcess = fileArray.slice(0, remainingSlots);
    setIsCompressing(true);

    try {
      const processed: SelectedPhoto[] = [];
      for (let i = 0; i < toProcess.length; i += 1) {
        const result = await compressPlantImage(toProcess[i]);
        const slotIndex = photos.length + i;
        processed.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file: result.file,
          previewDataUrl: result.previewDataUrl,
          originalBytes: result.originalBytes,
          compressedBytes: result.compressedBytes,
          label: slotHints[slotIndex] ?? slotHints[0],
        });
      }
      setPhotos((prev) => [...prev, ...processed]);
      if (fileArray.length > remainingSlots) {
        setErrorMessage(t("errMaxPhotos"));
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : t("errServer")
      );
    } finally {
      setIsCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (nativeCameraInputRef.current) nativeCameraInputRef.current.value = "";
    }
  }

  async function openLiveCamera() {
    setErrorMessage(null);
    setCameraError(null);

    if (photos.length >= MAX_PHOTOS) {
      setErrorMessage(t("errMaxPhotos"));
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      nativeCameraInputRef.current?.click();
      return;
    }

    setCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setCameraError(t("cameraFallback"));
    }
  }

  function closeLiveCamera() {
    stopCameraStream();
    setCameraOpen(false);
    setCameraError(null);
  }

  async function captureCameraFrame() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.9)
    );
    if (!blob) return;

    const capturedFile = new File([blob], `camera-${Date.now()}.jpg`, {
      type: "image/jpeg",
    });
    closeLiveCamera();
    await handleFiles([capturedFile]);
  }

  function removePhoto(id: string) {
    setPhotos((prev) => prev.filter((item) => item.id !== id));
    setErrorMessage(null);
  }

  function updateLabel(id: string, label: string) {
    setPhotos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, label } : item))
    );
  }

  async function submitScan() {
    if (photos.length === 0 || isScanning) return;

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setErrorMessage(tCommon("offlineScan"));
      return;
    }

    setErrorMessage(null);
    setIsScanning(true);
    setStageText(t("stageSending"));

    const timer1 = setTimeout(() => setStageText(t("stageChecking")), 1800);
    const timer2 = setTimeout(() => setStageText(t("stageWriting")), 4500);

    try {
      const formData = new FormData();
      formData.append("locale", locale);
      for (const item of photos) {
        formData.append("photos", item.file);
        formData.append("photoLabels", item.label);
      }

      const res = await fetch("/api/scan", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as
        | ScanApiSuccess
        | { error?: string; retryable?: boolean };

      if (!res.ok || !("diagnosis" in payload)) {
        const msg =
          "error" in payload && payload.error ? payload.error : t("errServer");
        setErrorMessage(msg);
        return;
      }

      try {
        const storedRecord = {
          ...payload,
          photoPreviews: photos.map((p) => ({
            label: p.label,
            dataUrl: p.previewDataUrl,
          })),
        };
        sessionStorage.setItem(
          "agriscan:last_result",
          JSON.stringify(storedRecord)
        );
        sessionStorage.setItem(
          `agriscan:result:${payload.id}`,
          JSON.stringify(storedRecord)
        );
      } catch {
        // Ignore sessionStorage quota issues gracefully
      }

      router.push(`/result?id=${encodeURIComponent(payload.id)}`);
    } catch {
      setErrorMessage(t("errServer"));
    } finally {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setIsScanning(false);
      setStageText("");
    }
  }

  return (
    <div className="space-y-6">
      <section
        aria-label={t("dropTitle")}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files) {
            void handleFiles(e.dataTransfer.files);
          }
        }}
        className={`rounded-3xl border-2 border-dashed p-6 text-center transition-colors sm:p-8 ${
          isDragging
            ? "border-[#15803d] bg-[#dcfce7]"
            : "border-[#86b685] bg-white"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          aria-label="Choose plant photos from device"
          onChange={(e) => {
            if (e.target.files) void handleFiles(e.target.files);
          }}
        />
        <input
          ref={nativeCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          aria-label="Take a plant photo using phone camera"
          onChange={(e) => {
            if (e.target.files) void handleFiles(e.target.files);
          }}
        />

        <div className="mx-auto max-w-xl space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#14532d]">
            <Upload className="h-8 w-8" aria-hidden="true" />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-[#0f2414]">
              {t("dropTitle")}
            </h2>
            <p className="mt-1 text-base text-[#2c4631]">{t("dropBody")}</p>
          </div>

          <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              disabled={isCompressing || isScanning || photos.length >= MAX_PHOTOS}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#15803d] px-6 py-3 text-lg font-extrabold text-white transition-colors hover:bg-[#14532d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Upload className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{t("uploadBtn")}</span>
            </button>

            <button
              type="button"
              disabled={isCompressing || isScanning || photos.length >= MAX_PHOTOS}
              onClick={() => void openLiveCamera()}
              className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl border-2 border-[#15803d] bg-[#f3f7f2] px-6 py-3 text-lg font-bold text-[#14532d] transition-colors hover:bg-[#dcfce7] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{t("cameraBtn")}</span>
            </button>
          </div>

          {isCompressing && (
            <p className="inline-flex items-center gap-2 text-base font-bold text-[#14532d]">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>{t("compressing")}</span>
            </p>
          )}
        </div>
      </section>

      {cameraOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("cameraTitle")}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-lg space-y-4 rounded-3xl border-2 border-[#b8d2b7] bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-[#0f2414]">
                {t("cameraTitle")}
              </h3>
              <button
                type="button"
                onClick={closeLiveCamera}
                aria-label={t("cancel")}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#b8d2b7] text-[#0f2414] hover:bg-[#e6f2e4]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {cameraError ? (
              <div className="space-y-4 rounded-2xl bg-[#fef3c7] p-4 text-[#78350f]">
                <p className="text-base font-semibold">{cameraError}</p>
                <button
                  type="button"
                  onClick={() => {
                    closeLiveCamera();
                    nativeCameraInputRef.current?.click();
                  }}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#15803d] px-4 py-2.5 text-base font-bold text-white hover:bg-[#14532d]"
                >
                  <Camera className="h-5 w-5" aria-hidden="true" />
                  <span>{t("openPhoneCamera")}</span>
                </button>
              </div>
            ) : (
              <>
                <div className="overflow-hidden rounded-2xl border-2 border-[#b8d2b7] bg-black">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="aspect-4/3 w-full object-cover"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => void captureCameraFrame()}
                    className="inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#15803d] px-5 py-3 text-lg font-extrabold text-white hover:bg-[#14532d]"
                  >
                    <Camera className="h-5 w-5" aria-hidden="true" />
                    <span>{t("capturePhoto")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={closeLiveCamera}
                    className="inline-flex min-h-13 items-center justify-center rounded-2xl border-2 border-[#b8d2b7] px-5 py-3 text-base font-bold text-[#0f2414] hover:bg-[#e6f2e4]"
                  >
                    {t("cancel")}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {photos.length > 0 && (
        <section
          aria-label="Selected photos ready for scan"
          className="space-y-4 rounded-3xl border-2 border-[#b8d2b7] bg-white p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-extrabold text-[#0f2414]">
              {t("readyHeading", { count: photos.length, max: MAX_PHOTOS })}
            </h3>
            <span className="rounded-full bg-[#dcfce7] px-3 py-1 text-sm font-bold text-[#14532d]">
              {t("gpsRemoved")}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#d8e8d7] bg-[#f3f7f2]"
              >
                <div className="relative aspect-4/3 w-full bg-[#e6f2e4]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.previewDataUrl}
                    alt={`Plant photo ${idx + 1}: ${photo.label}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    disabled={isScanning}
                    onClick={() => removePhoto(photo.id)}
                    aria-label={`Remove photo ${idx + 1}`}
                    className="absolute top-2 right-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 text-[#991b1b] shadow-sm hover:bg-[#fee2e2] disabled:opacity-50"
                  >
                    <Trash2 className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-2 p-3">
                  <label className="block text-xs font-bold text-[#2c4631]">
                    {t("angleLabel", { num: idx + 1 })}
                    <select
                      value={photo.label}
                      disabled={isScanning}
                      onChange={(e) => updateLabel(photo.id, e.target.value)}
                      className="mt-1 min-h-10 w-full rounded-xl border border-[#b8d2b7] bg-white px-2.5 py-1.5 text-sm font-semibold text-[#0f2414]"
                    >
                      <option value={t("angleLeaf")}>{t("angleLeaf")}</option>
                      <option value={t("angleWhole")}>{t("angleWhole")}</option>
                      <option value={t("angleFruit")}>{t("angleFruit")}</option>
                    </select>
                  </label>
                  <p className="text-xs font-medium text-[#2c4631]">
                    {t("compressedLabel")} {formatBytes(photo.originalBytes)} →{" "}
                    <strong className="text-[#14532d]">
                      {formatBytes(photo.compressedBytes)}
                    </strong>
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              disabled={isScanning || isCompressing}
              onClick={() => void submitScan()}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-[#15803d] px-6 py-3.5 text-xl font-extrabold text-white transition-colors hover:bg-[#14532d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isScanning ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                  <span>{stageText || t("stageChecking")}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-6 w-6 shrink-0" aria-hidden="true" />
                  <span>{t("submitBtn")}</span>
                </>
              )}
            </button>
          </div>
        </section>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-[#dc2626] bg-[#fef2f2] p-4 text-[#991b1b] sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
            <p className="text-base font-bold">{errorMessage}</p>
          </div>
          {photos.length > 0 && !isScanning && (
            <button
              type="button"
              onClick={() => void submitScan()}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#991b1b] px-4 py-2 text-sm font-bold text-white hover:bg-[#7f1d1d]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>{tCommon("tryAgain")}</span>
            </button>
          )}
        </div>
      )}

      <div className="flex items-center justify-between rounded-2xl border border-[#b8d2b7] bg-white px-4 py-3 text-sm">
        <span className="font-medium text-[#2c4631]">{t("helpPrompt")}</span>
        <Link
          href="/help"
          className="font-extrabold text-[#14532d] underline underline-offset-4 hover:text-[#15803d]"
        >
          {t("helpLink")}
        </Link>
      </div>
    </div>
  );
}
