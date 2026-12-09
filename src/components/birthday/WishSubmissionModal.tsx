"use client";

import { useCallback, useRef, useState } from "react";
import { CheckCircle2, ImagePlus, Sparkles, UploadCloud, X } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { fireCelebrationConfetti } from "@/components/birthday/CelebrationEffects";

interface SelectedPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

interface WishSubmissionModalProps {
  open: boolean;
  onClose: () => void;
  slug: string;
  personName: string;
  anonymousEnabled: boolean;
  photoUploadsEnabled: boolean;
  confettiColors: string[];
  onSubmitted: (requiresApproval: boolean) => void;
}

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function WishSubmissionModal({
  open,
  onClose,
  slug,
  personName,
  anonymousEnabled,
  photoUploadsEnabled,
  confettiColors,
  onSubmitted,
}: WishSubmissionModalProps) {
  const [contributorName, setContributorName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [message, setMessage] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const addFiles = useCallback(
    (incoming: FileList | File[]) => {
      setError("");
      const maxFiles = APP_CONFIG.maxPhotosPerWish;
      const maxBytes = APP_CONFIG.maxUploadMb * 1024 * 1024;
      const list = Array.from(incoming);

      setPhotos((prev) => {
        const next = [...prev];
        for (const file of list) {
          if (next.length >= maxFiles) {
            setError(`You can upload up to ${maxFiles} photos per wish.`);
            break;
          }
          if (!ALLOWED_TYPES.has(file.type)) {
            setError(
              `"${file.name}" is not supported. Please choose JPEG, PNG, or WebP images.`
            );
            continue;
          }
          if (file.size > maxBytes) {
            setError(
              `"${file.name}" exceeds the ${APP_CONFIG.maxUploadMb}MB limit.`
            );
            continue;
          }
          next.push({
            id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
            file,
            previewUrl: URL.createObjectURL(file),
          });
        }
        return next;
      });
    },
    []
  );

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const resetAndClose = () => {
    for (const p of photos) URL.revokeObjectURL(p.previewUrl);
    setPhotos([]);
    setContributorName("");
    setRelationship("");
    setMessage("");
    setAnonymous(false);
    setPermissionConfirmed(false);
    setError("");
    setSuccessMsg("");
    setUploadProgress(0);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (!anonymous && contributorName.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    if (message.trim().length < 2) {
      setError("Please write a birthday message.");
      return;
    }
    if (!permissionConfirmed) {
      setError("Please confirm you have permission to share this message and any photos.");
      return;
    }

    const formData = new FormData();
    formData.append("contributor_name", contributorName.trim());
    formData.append("relationship", relationship.trim());
    formData.append("message", message.trim());
    formData.append("anonymous", String(anonymous));
    formData.append("permission_confirmed", String(permissionConfirmed));
    formData.append("website", honeypot);
    for (const p of photos) {
      formData.append("photos", p.file);
    }

    setSubmitting(true);
    setUploadProgress(15);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/public/pages/${encodeURIComponent(slug)}/wishes`);

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable) {
        const pct = Math.min(95, Math.round((evt.loaded / evt.total) * 90) + 5);
        setUploadProgress(pct);
      }
    };

    xhr.onload = () => {
      setSubmitting(false);
      setUploadProgress(100);
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          setSuccessMsg(data.message);
          fireCelebrationConfetti(confettiColors);
          onSubmitted(Boolean(data.requiresApproval));
        } else {
          setError(data.error || "Could not send your wish.");
          setUploadProgress(0);
        }
      } catch {
        setError("Unexpected response from server.");
        setUploadProgress(0);
      }
    };

    xhr.onerror = () => {
      setSubmitting(false);
      setUploadProgress(0);
      setError("Network error while sending your wish. Please try again.");
    };

    xhr.send(formData);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-modal-title"
    >
      <div className="relative my-auto w-full max-w-xl rounded-3xl border border-[var(--wb-border)] bg-[var(--wb-surface)] p-6 sm:p-8 shadow-2xl">
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--wb-border)] text-[var(--wb-text-muted)] hover:text-[var(--wb-text)] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {successMsg ? (
          <div className="py-8 text-center space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="font-serif-display text-3xl font-semibold">
              Wish Received!
            </h2>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--wb-text-muted)]">
              {successMsg}
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 rounded-full bg-[#29252B] px-7 py-3 text-sm font-semibold text-[#FFF9F2] cursor-pointer"
            >
              Back to Celebration
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-1 pr-8">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#B88F48]">
                <Sparkles className="h-3.5 w-3.5" />
                Write a Birthday Wish
              </p>
              <h2 id="wish-modal-title" className="font-serif-display text-3xl font-semibold">
                Celebrate {personName}
              </h2>
              <p className="text-xs text-[var(--wb-text-muted)]">
                No account required. Share a heartfelt note and favourite photos.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              {/* Honeypot anti-spam field */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              {anonymousEnabled && (
                <label className="flex items-center justify-between rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-4 py-2.5 text-xs font-medium cursor-pointer">
                  <span>Send this wish anonymously</span>
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                    className="h-4 w-4 accent-[#D6B779]"
                  />
                </label>
              )}

              <div className="grid gap-3.5 sm:grid-cols-2">
                {!anonymous && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required={!anonymous}
                      maxLength={100}
                      value={contributorName}
                      onChange={(e) => setContributorName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="mt-1 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
                    />
                  </div>
                )}
                <div className={anonymous ? "sm:col-span-2" : ""}>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                    Relationship (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    placeholder="Best Friend, Sister, Colleague..."
                    className="mt-1 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                  Your Birthday Message *
                </label>
                <textarea
                  required
                  rows={4}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Write something warm for ${personName}...`}
                  className="mt-1 w-full rounded-xl border border-[var(--wb-border)] bg-[var(--wb-bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#D6B779]"
                />
              </div>

              {photoUploadsEnabled && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wb-text-muted)]">
                    Upload Photographs (Optional · Up to {APP_CONFIG.maxPhotosPerWish})
                  </label>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragging(false);
                      if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`mt-1.5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-5 text-center transition-colors cursor-pointer ${
                      dragging
                        ? "border-[#D6B779] bg-[#F4C9D8]/20"
                        : "border-[var(--wb-border)] bg-[var(--wb-bg)] hover:border-[#D6B779]"
                    }`}
                  >
                    <UploadCloud className="h-6 w-6 text-[#B88F48]" />
                    <p className="mt-2 text-xs font-medium">
                      Drag &amp; drop photos here, or{" "}
                      <span className="underline">browse files</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--wb-text-muted)]">
                      JPEG, PNG, or WebP · Max {APP_CONFIG.maxUploadMb}MB each
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        if (e.target.files) addFiles(e.target.files);
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </div>

                  {photos.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {photos.map((p) => (
                        <div
                          key={p.id}
                          className="group relative aspect-square overflow-hidden rounded-xl border border-[var(--wb-border)]"
                        >
                          <img
                            src={p.previewUrl}
                            alt={p.file.name}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto(p.id)}
                            aria-label={`Remove ${p.file.name}`}
                            className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      {photos.length < APP_CONFIG.maxPhotosPerWish && (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex aspect-square flex-col items-center justify-center rounded-xl border border-dashed border-[var(--wb-border)] text-[var(--wb-text-muted)] hover:border-[#D6B779] cursor-pointer"
                        >
                          <ImagePlus className="h-5 w-5" />
                          <span className="mt-1 text-[10px]">Add more</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              <label className="flex items-start gap-2.5 rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg)] p-3 text-xs leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  checked={permissionConfirmed}
                  onChange={(e) => setPermissionConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#D6B779]"
                />
                <span className="text-[var(--wb-text-muted)]">
                  I confirm I have permission to share this message and any uploaded
                  photographs on this WishBloom birthday page.
                </span>
              </label>

              {submitting && uploadProgress > 0 && (
                <div className="space-y-1">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F4C9D8]/30">
                    <div
                      className="h-full rounded-full bg-[#D6B779] transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-center text-[var(--wb-text-muted)]">
                    Uploading memories... {uploadProgress}%
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#29252B] px-6 py-3.5 text-sm font-semibold text-[#FFF9F2] hover:bg-[#3f3942] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? "Sending Your Wish..." : "Send Birthday Wish"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
