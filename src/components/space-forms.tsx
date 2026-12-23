"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { addPost, addUpload, removeFromSpace } from "@/app/community-actions";
import { MAX_FILE } from "@/lib/files";
import { complete, suggestions } from "@/lib/mentions";
import { useAction } from "./action-form";

/** Redraws large photos smaller. This also drops the location a phone stores inside them. */
async function shrink(file: File): Promise<File> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return file;
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) });
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
  return blob ? new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" }) : file;
}

export function UploadForm({ space }: { space: string }) {
  const { pending, run, message } = useAction();
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");
  const send = () => {
    const chosen = input.current?.files?.[0];
    if (!chosen) return setProblem("Choose a file.");
    setProblem("");
    run(async () => {
      const file = await shrink(chosen).catch(() => chosen);
      if (file.size > MAX_FILE) return { ok: false, error: "Files can be up to 2 MB." };
      const form = new FormData();
      form.set("file", file);
      const result = await addUpload(space, form);
      if (result.ok && input.current) input.current.value = "";
      return result;
    });
  };
  return (
    <form className="mt-3 flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <label className="min-w-0 flex-1 text-sm font-semibold">Share a picture or file<input ref={input} type="file" accept="image/jpeg,image/png,image/gif,image/webp,application/pdf,.txt,.csv,.gpx" className="field mt-1" /></label>
      <button type="submit" disabled={pending} className="btn btn-outline">{pending ? "Uploading…" : "Upload"}</button>
      <p className="w-full text-sm text-muted">Up to 2 MB. Cleared after a day. This is a public demo, so share nothing personal.</p>
      {problem || message}
    </form>
  );
}

export function PostForm({ space, guest, names }: { space: string; guest: boolean; names: string[] }) {
  const { pending, run, message } = useAction();
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const router = useRouter();
  const field = useRef<HTMLInputElement>(null);
  const offered = suggestions(body, names).filter((n) => body !== complete(body, n));
  // New messages from other people appear without reloading.
  useEffect(() => {
    const timer = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, 15_000);
    return () => clearInterval(timer);
  }, [router]);
  return (
    <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await addPost(space, body, name); if (r.ok) setBody(""); return r; }); }}>
      {guest && <label className="text-sm font-semibold">Your name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="name" className="field mt-1" /></label>}
      <label className="min-w-0 flex-1 text-sm font-semibold">Message<input ref={field} value={body} onChange={(e) => setBody(e.target.value)} maxLength={500} className="field mt-1" /></label>
      <button type="submit" disabled={pending || !body.trim() || (guest && !name.trim())} className="btn btn-primary">Send</button>
      {offered.length > 0 && (
        <ul aria-label="People to tag" className="flex w-full flex-wrap gap-2">
          {offered.map((n) => <li key={n}><button type="button" className="btn btn-outline" onClick={() => { setBody(complete(body, n)); field.current?.focus(); }}>{n}</button></li>)}
        </ul>
      )}
      {!guest && <p className="w-full text-sm text-muted">Type @ to tag someone. They can read that message even if they aren&apos;t in this chat.</p>}
      {guest && <p className="w-full text-sm text-muted">Anyone viewing this event can read your name and message.</p>}
      {message}
    </form>
  );
}

export function Remove({ kind, id, what }: { kind: "post" | "upload"; id: number; what: string }) {
  const { pending, run, message } = useAction();
  return <><button type="button" disabled={pending} onClick={() => run(() => removeFromSpace(kind, id))} className="cursor-pointer text-sm font-semibold text-brand-strong underline">Remove<span className="sr-only"> {what}</span></button>{message}</>;
}
