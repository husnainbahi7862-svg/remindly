"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useT } from "@/lib/i18n/client";

export default function DeleteReminderButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/reminders/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/reminders");
        router.refresh();
        return;
      }
      setError(t("rem.deleteFail"));
    } catch {
      setError(t("rem.serverFail"));
    }
    setBusy(false);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg border border-outline-variant px-4 py-2 text-sm text-error transition-colors hover:bg-error-container"
      >
        <Trash2 size={16} /> {t("common.delete")}
      </button>
      <ConfirmDialog
        open={open}
        title={t("rem.deleteTitle")}
        message={t("rem.deleteMsg", { title })}
        busy={busy}
        error={error}
        onConfirm={remove}
        onCancel={() => {
          setOpen(false);
          setError("");
        }}
      />
    </>
  );
}
