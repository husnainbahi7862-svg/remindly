"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, Mail, MessageSquare } from "lucide-react";

type Entry = {
  id: number;
  title: string;
  category: string;
  channel: ("Email" | "SMS")[];
  to: string;
  time: string;
  status: "Sent" | "Failed";
  note?: string;
};

const log: Entry[] = [
  { id: 1, title: "Electricity bill", category: "Bill", channel: ["Email", "SMS"], to: "2 people", time: "2026-12-22 09:00", status: "Sent" },
  { id: 2, title: "School fee", category: "Bill", channel: ["Email", "SMS"], to: "2 people", time: "2026-12-21 09:00", status: "Sent" },
  { id: 3, title: "Paracetamol (shop stock)", category: "Stock", channel: ["SMS"], to: "3 people", time: "2026-12-20 18:00", status: "Failed", note: "SMS gateway offline" },
  { id: 4, title: "Passport renewal", category: "Document", channel: ["Email"], to: "1 person", time: "2026-12-19 09:00", status: "Sent" },
  { id: 5, title: "Weekly summary", category: "Summary", channel: ["Email"], to: "1 person", time: "2026-12-15 09:00", status: "Sent" },
  { id: 6, title: "Cough syrup", category: "Medicine", channel: ["Email"], to: "1 person", time: "2026-12-12 09:00", status: "Failed", note: "Invalid email address" },
];

const chip = {
  Sent: "bg-success-container text-success",
  Failed: "bg-error-container text-error",
};

export default function HistoryView() {
  const [filter, setFilter] = useState<"All" | "Sent" | "Failed">("All");
  const shown = log.filter((e) => filter === "All" || e.status === filter);
  const sent = log.filter((e) => e.status === "Sent").length;
  const failed = log.length - sent;

  const stats = [
    { label: "Total attempts", value: log.length, tone: "text-on-surface" },
    { label: "Sent", value: sent, tone: "text-success" },
    { label: "Failed", value: failed, tone: "text-error" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-outline-variant bg-white p-4">
            <p className="text-sm text-on-surface-variant">{s.label}</p>
            <p className={`mt-1 font-display text-3xl font-bold ${s.tone}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-outline-variant bg-white lg:col-span-2">
          <div className="flex items-center justify-between border-b border-outline-variant px-4 py-3">
            <h2 className="font-display font-semibold">Sent reminders</h2>
            <div className="flex gap-2">
              {(["All", "Sent", "Failed"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    filter === f
                      ? "bg-primary text-white"
                      : "bg-surface-container text-on-surface-variant hover:bg-surface-high"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <ul className="divide-y divide-outline-variant">
            {shown.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm transition-colors hover:bg-surface-low">
                <div>
                  <p className="font-medium">{e.title}</p>
                  <p className="text-xs text-on-surface-variant">
                    {e.category} - {e.to}
                    {e.note ? ` - ${e.note}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex gap-1.5 text-on-surface-variant">
                    {e.channel.includes("Email") && <Mail size={15} />}
                    {e.channel.includes("SMS") && <MessageSquare size={15} />}
                  </div>
                  <span className="font-mono text-xs text-on-surface-variant">{e.time}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${chip[e.status]}`}>{e.status}</span>
                </div>
              </li>
            ))}
            {shown.length === 0 && (
              <li className="px-4 py-10 text-center text-sm text-on-surface-variant">Nothing to show.</li>
            )}
          </ul>
        </section>

        <section className="rounded-xl border border-outline-variant bg-white p-4">
          <h2 className="mb-4 font-display font-semibold">Activity timeline</h2>
          <ol className="space-y-4 border-l border-outline-variant pl-4">
            {log.slice(0, 5).map((e) => (
              <li key={e.id} className="relative text-sm">
                <span className="absolute -left-[26px] top-0.5 bg-white">
                  {e.status === "Sent" ? (
                    <CheckCircle2 size={18} className="text-success" />
                  ) : (
                    <XCircle size={18} className="text-error" />
                  )}
                </span>
                <p className="font-medium">
                  {e.status === "Sent" ? "Sent" : "Failed"}: {e.title}
                </p>
                <p className="font-mono text-xs text-on-surface-variant">{e.time}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
