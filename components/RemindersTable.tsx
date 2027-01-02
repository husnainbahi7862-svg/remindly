"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Pencil, Trash2, Mail, MessageSquare, ChevronRight } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useT } from "@/lib/i18n/client";
import { catLabel, type Key } from "@/lib/i18n";

export type Row = {
  id: string;
  title: string;
  category: string;
  channels: ("Email" | "SMS")[];
  recipients: number;
  dueDate: string;
  days: number;
  when: string;
  status: "expired" | "soon" | "safe";
};

const chip = {
  expired: "bg-error-container text-error",
  soon: "bg-warning-container text-warning",
  safe: "bg-success-container text-success",
};
const statuses = ["all", "expired", "soon", "safe"] as const;

export default function RemindersTable({ rows, initialStatus = "all" }: { rows: Row[]; initialStatus?: string }) {
  const router = useRouter();
  const { t } = useT();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [st, setSt] = useState(initialStatus);
  const [target, setTarget] = useState<{ id: string; title: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const cats = Array.from(new Set(["Document", "Medicine", "Stock", "Bill", "Event", ...rows.map((r) => r.category)]));

  async function confirmDelete() {
    if (!target) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/reminders/${target.id}`, { method: "DELETE" });
      if (res.ok) {
        setTarget(null);
        router.refresh();
      } else {
        setError(t("rem.deleteFail"));
      }
    } catch {
      setError(t("rem.serverFail"));
    }
    setBusy(false);
  }

  const shown = rows.filter(
    (r) =>
      r.title.toLowerCase().includes(q.toLowerCase()) &&
      (cat === "All" || r.category === cat) &&
      (st === "all" || r.status === st)
  );

  return (
    <section className="rounded-xl border border-outline-variant bg-white">
      <div className="flex flex-wrap items-center gap-3 border-b border-outline-variant p-4">
        <div className="flex min-w-60 flex-1 items-center gap-2 rounded-lg border border-outline-variant px-3 py-2">
          <Search size={16} className="text-outline" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("rem.search")}
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm"
        >
          <option value="All">{t("rem.all")}</option>
          {cats.map((c) => (
            <option key={c} value={c}>
              {catLabel(t, c)}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap gap-2">
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setSt(s)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                st === s
                  ? "bg-primary text-white"
                  : "bg-surface-container text-on-surface-variant hover:bg-surface-high"
              }`}
            >
              {s === "all" ? t("rem.all") : t(`status.${s}` as Key)}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead className="bg-surface-low text-xs uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3 text-start">{t("rem.col.reminder")}</th>
              <th className="px-4 py-3 text-start">{t("rem.col.category")}</th>
              <th className="px-4 py-3 text-start">{t("rem.col.date")}</th>
              <th className="px-4 py-3 text-start">{t("rem.col.channels")}</th>
              <th className="px-4 py-3 text-start">{t("rem.col.status")}</th>
              <th className="px-4 py-3 text-end">{t("rem.col.actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {shown.map((r) => (
              <tr
                key={r.id}
                tabIndex={0}
                onClick={() => router.push(`/reminders/${r.id}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") router.push(`/reminders/${r.id}`);
                }}
                className="group cursor-pointer transition-colors hover:bg-surface-low focus:bg-surface-low focus:outline-none"
              >
                <td className="px-4 py-3">
                  <p className="font-medium group-hover:text-secondary">{r.title}</p>
                  <p className="text-xs text-on-surface-variant">
                    {r.recipients === 1 ? t("common.people1") : t("common.people", { n: r.recipients })}
                  </p>
                </td>
                <td className="px-4 py-3">{catLabel(t, r.category)}</td>
                <td className="px-4 py-3">
                  <p className="font-mono text-xs">{r.dueDate}</p>
                  <p className="font-mono text-xs text-on-surface-variant">{r.when}</p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 text-on-surface-variant">
                    {r.channels.includes("Email") && <Mail size={16} />}
                    {r.channels.includes("SMS") && <MessageSquare size={16} />}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${chip[r.status]}`}>
                    {t(`status.${r.status}` as Key)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3 text-on-surface-variant">
                    <Link
                      href={`/reminders/${r.id}/edit`}
                      onClick={(e) => e.stopPropagation()}
                      className="transition-colors hover:text-secondary"
                      aria-label={t("common.edit")}
                    >
                      <Pencil size={16} />
                    </Link>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setError("");
                        setTarget({ id: r.id, title: r.title });
                      }}
                      className="transition-colors hover:text-error"
                      aria-label={t("common.delete")}
                    >
                      <Trash2 size={16} />
                    </button>
                    <ChevronRight size={16} className="rtl:rotate-180 text-outline transition-transform group-hover:translate-x-0.5" />
                  </div>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-on-surface-variant">
                  {t("rem.none")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={target !== null}
        title={t("rem.deleteTitle")}
        message={t("rem.deleteMsg", { title: target?.title ?? "" })}
        busy={busy}
        error={error}
        onConfirm={confirmDelete}
        onCancel={() => {
          setTarget(null);
          setError("");
        }}
      />
    </section>
  );
}
