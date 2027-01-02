"use client";

import { useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { useT } from "@/lib/i18n/client";

async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const max = 1600;
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot prepare the photo.");
  ctx.drawImage(bmp, 0, 0, w, h);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not prepare the photo."))), "image/jpeg", 0.85)
  );
}

export default function PhotoUpload({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const hasPhoto = value.startsWith("http");

  async function pick(file: File | undefined) {
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) {
      setError(t("photo.err.file"));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError(t("photo.err.size"));
      return;
    }
    setBusy(true);
    try {
      const blob = await shrink(file);
      const signRes = await fetch("/api/upload/sign", { method: "POST" });
      const sign = await signRes.json();
      if (!signRes.ok) throw new Error(sign.message || "Could not start the upload.");

      const fd = new FormData();
      fd.append("file", blob, "photo.jpg");
      fd.append("api_key", sign.apiKey);
      fd.append("timestamp", String(sign.timestamp));
      fd.append("signature", sign.signature);
      fd.append("folder", sign.folder);

      const up = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`, {
        method: "POST",
        body: fd,
      });
      const out = await up.json();
      if (!up.ok) throw new Error(out?.error?.message || "Upload failed.");
      onChange(out.secure_url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    }
    setBusy(false);
  }

  if (hasPhoto) {
    return (
      <div className="space-y-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={value} alt={t("photo.alt")} className="max-h-64 rounded-lg border border-outline-variant object-cover" />
        <button
          type="button"
          onClick={() => onChange("")}
          className="flex items-center gap-2 rounded-lg border border-outline-variant px-3 py-1.5 text-sm text-error transition-colors hover:bg-error-container"
        >
          <Trash2 size={14} /> {t("photo.remove")}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-outline-variant p-8 text-center text-sm text-on-surface-variant transition-colors hover:border-secondary">
        <ImagePlus size={24} />
        <span>{busy ? t("photo.uploading") : t("photo.choose")}</span>
        <input
          type="file"
          accept="image/*"
          disabled={busy}
          className="hidden"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      {error && <p className="rounded-lg bg-error-container px-3 py-2 text-sm text-error">{error}</p>}
    </div>
  );
}
