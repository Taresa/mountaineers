"use client";

import { useRef, useState } from "react";
import { removeAvatar, setAvatar } from "@/app/community-actions";
import { useAction } from "./action-form";

/** Crops to a small square. Redrawing also drops the location a phone stores inside a photo. */
async function square(file: File): Promise<File> {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = Object.assign(document.createElement("canvas"), { width: 256, height: 256 });
  canvas.getContext("2d")!.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 256, 256);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
  if (!blob) throw new Error("no picture");
  return new File([blob], "profile.jpg", { type: "image/jpeg" });
}

export function AvatarForm({ has }: { has: boolean }) {
  const { pending, run, message } = useAction();
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");
  const send = () => {
    const chosen = input.current?.files?.[0];
    if (!chosen) return setProblem("Choose a picture.");
    setProblem("");
    run(async () => {
      const file = await square(chosen).catch(() => null);
      if (!file) return { ok: false, error: "That picture couldn't be read. Try a JPEG or PNG." };
      const form = new FormData();
      form.set("file", file);
      const result = await setAvatar(form);
      if (result.ok && input.current) input.current.value = "";
      return result;
    });
  };
  return (
    <form className="flex min-w-0 flex-1 basis-72 flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <label className="w-full min-w-0 text-sm font-semibold">Profile picture<input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="field mt-1" /></label>
      <button type="submit" disabled={pending} className="btn btn-outline">{pending ? "Saving…" : "Save picture"}</button>
      {has && <button type="button" disabled={pending} onClick={() => run(removeAvatar)} className="cursor-pointer text-sm font-semibold text-brand-strong underline">Remove picture</button>}
      <p className="w-full text-sm text-muted">Members can see it, and so can visitors if you hold a club role or lead something they can see. It&apos;s cut to a square, and in this public demo it clears after a day, so don&apos;t use a photo of a real person.</p>
      {problem || message}
    </form>
  );
}
