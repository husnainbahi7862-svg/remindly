"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function DeleteReminderButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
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
      setError("Could not delete. Please try again.");
    } catch {
      setError("Could not reach the server.");
    }
    setBusy(false);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg border border-outline-variant px-4 py-2 text-sm text-error transition-colors hover:bg-error-container"
      >
        <Trash2 size={16} /> Delete
      </button>
      <ConfirmDialog
        open={open}
        title="Delete this reminder?"
        message={`"${title}" and all of its upcoming reminder times will be removed. This cannot be undone.`}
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
