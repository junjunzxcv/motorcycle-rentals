"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { adminContractAction, type UploadState } from "@/app/actions";
import { compressImage } from "@/lib/compress";

const MAX = 4 * 1024 * 1024;
const fmt = (n: number) => (n > 1024 * 1024 ? (n / 1024 / 1024).toFixed(1) + " MB" : Math.ceil(n / 1024) + " KB");

// Staff upload for signed contracts and agreements: photos (compressed) or any other file type.
export default function ContractUpload({ bookingId }: { bookingId: string }) {
  const [state, action, pending] = useActionState<UploadState, FormData>(adminContractAction, {});
  const [files, setFiles] = useState<File[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const total = files.reduce((n, f) => n + f.size, 0);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    setErr(null);
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    try {
      const ready = await Promise.all(picked.map((f) => (f.type.startsWith("image/") ? compressImage(f, 2200, 0.85) : Promise.resolve(f))));
      setFiles((cur) => [...cur, ...ready]);
    } catch (e2) {
      setErr((e2 as Error).message);
    }
  }

  function upload() {
    if (!files.length) return setErr("Choose at least one file.");
    if (total > MAX) return setErr(`Too large (${fmt(total)}). Upload under 4 MB at a time, or split into several uploads.`);
    const fd = new FormData();
    fd.set("id", bookingId);
    files.forEach((f) => fd.append("files", f));
    startTransition(() => action(fd));
    setFiles([]);
  }

  return (
    <div className="rounded-2xl border border-neutral-200 p-4">
      <input ref={input} type="file" multiple onChange={pick} className="sr-only" data-testid="contract-input" />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => input.current?.click()} className="btn-ghost">📎 Choose files or take photos</button>
        <button type="button" onClick={upload} disabled={pending || !files.length} className="btn-red disabled:opacity-50">
          {pending ? "Uploading…" : `Upload ${files.length || ""} to Google Drive`}
        </button>
      </div>
      {files.length > 0 && (
        <ul className="mt-3 text-sm space-y-1">
          {files.map((f, i) => (
            <li key={i} className="flex justify-between gap-3">
              <span className="truncate">{f.name}</span>
              <span className="shrink-0 text-neutral-500">{fmt(f.size)} <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="ml-2 text-brand-600 font-bold" aria-label={`Remove ${f.name}`}>✕</button></span>
            </li>
          ))}
          <li className={`text-xs ${total > MAX ? "text-brand-600 font-bold" : "text-neutral-500"}`}>Total {fmt(total)} of 4 MB per upload</li>
        </ul>
      )}
      {(err || state.error) && <p className="mt-2 text-sm font-semibold text-brand-600" role="alert">{err || state.error}</p>}
      {state.done && !pending && <p className="mt-2 text-sm font-semibold text-emerald-700">✓ Uploaded {state.done} file{state.done > 1 ? "s" : ""} to Google Drive.</p>}
      <p className="mt-2 text-xs text-neutral-500">Photos are resized automatically. PDFs, Word files and other types are uploaded as they are.</p>
    </div>
  );
}
