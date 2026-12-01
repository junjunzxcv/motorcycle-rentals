"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { compressImage } from "@/lib/compress";

// One side of the license: tap to take/choose a photo, shows a preview, hands the compressed file up.
export default function LicenseUpload({ side, file, onChange }: { side: "Front" | "Back"; file: File | null; onChange: (f: File | null) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setError(null);
    setBusy(true);
    try {
      const small = await compressImage(f);
      if (small.size > 3 * 1024 * 1024) throw new Error("Photo is too large. Please retake it.");
      if (preview) URL.revokeObjectURL(preview);
      setPreview(URL.createObjectURL(small));
      onChange(small);
    } catch (err) {
      setError((err as Error).message);
      onChange(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <label className={`relative flex flex-col items-center justify-center aspect-[1.6] rounded-2xl border-2 border-dashed cursor-pointer overflow-hidden transition ${file ? "border-brand-600" : "border-neutral-300 hover:border-neutral-500"}`}>
      <input type="file" accept="image/*" capture="environment" onChange={pick} className="sr-only" aria-label={`${side} of driver's license`} data-testid={`license-${side.toLowerCase()}`} />
      {preview && file ? (
        <>
          <img src={preview} alt={`${side} of license`} className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold">✓ {side} · tap to change</span>
        </>
      ) : (
        <span className="text-center px-3">
          <span className="block text-2xl" aria-hidden>{busy ? "⏳" : "📷"}</span>
          <span className="block text-sm font-bold">{busy ? "Processing…" : `${side} of license`}</span>
          <span className="block text-[11px] text-neutral-500">Tap to take or choose a photo</span>
        </span>
      )}
      {error && <span className="absolute inset-x-2 bottom-2 rounded-lg bg-brand-600 px-2 py-1 text-[11px] font-bold text-white">{error}</span>}
    </label>
  );
}
