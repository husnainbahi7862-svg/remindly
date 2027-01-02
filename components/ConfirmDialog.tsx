"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { useT } from "@/lib/i18n/client";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText,
  busy = false,
  error = "",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  busy?: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useT();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" onClick={() => !busy && onCancel()} />
      <div className="fade-up relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-error-container text-error">
          <AlertTriangle size={24} />
        </span>
        <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-on-surface-variant">{message}</p>
        {error && <p className="mt-3 rounded-lg bg-error-container px-3 py-2 text-sm text-error">{error}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={busy}
            className="rounded-lg border border-outline-variant px-4 py-2 text-sm transition-colors hover:bg-surface-low disabled:opacity-50"
          >
            {t("common.cancel")}
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            className="rounded-lg bg-error px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {busy ? t("common.deleting") : (confirmText ?? t("common.delete"))}
          </button>
        </div>
      </div>
    </div>
  );
}
