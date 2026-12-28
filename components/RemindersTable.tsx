"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Pencil, Trash2, Mail, MessageSquare } from "lucide-react";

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
const label = { expired: "Date passed", soon: "Coming soon", safe: "Still safe" };
const categories = ["All", "Document", "Medicine", "Stock", "Bill", "Event"];
const statuses = [
  ["all", "All"],
  ["expired", "Date passed"],
  ["soon", "Coming soon"],
  ["safe", "Still safe"],
];

function daysText(d: number) {
  if (d < 0) return `${Math.abs(d)} days ago`;
  if (d === 0) return "today";
  return `in ${d} days`;
}

export default function RemindersTable({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [st, setSt] = useState("all");
  const [busy, setBusy] = useState<string | null>(null);
  const cats = ["All", ...Array.from(new Set(["Document", "Medicine", "Stock", "Bill", "Event", ...rows.map((r) => r.category)]))];

  async function remove(id: string, title: string) {
    if (!window.confirm(`Delete "${title}"?`)) return;
    setBusy(id);
    try {
      const res = await fetch(`/api/reminders/${id}`, { method: "DELETE" });
      if (res.ok) router.refresh();
      else window.alert("Could not delete. Please try again.");
    } catch {
      window.alert("Could not reach the server.");
    }
    setBusy(null);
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
            placeholder="Search by title..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm"
        >
          {cats.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <div className="flex gap-2">
          {statuses.map(([value, text]) => (
            <button
              key={value}
              onClick={() => setSt(value)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                st === value
                  ? "bg-primary text-white"
                  : "bg-surface-container text-on-surface-variant hover:bg-surface-high"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-low text-xs uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3">Reminder</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Channels</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {shown.map((r) => (
              <tr key={r.id} className="transition-colors hover:bg-surface-low">
                <td className="px-4 py-3">
                  <p className="font-medium">{r.title}</p>
                  <p className="text-xs text-on-surface-variant">{r.recipients} people</p>
                </td>
                <td className="px-4 py-3">{r.category}</td>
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
                    {label[r.status]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-3 text-on-surface-variant">
                    <button className="transition-colors hover:text-secondary" aria-label="Edit">
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => remove(r.id, r.title)}
                      disabled={busy === r.id}
                      className="transition-colors hover:text-error disabled:opacity-40"
                      aria-label="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-on-surface-variant">
                  No reminders to show.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}



