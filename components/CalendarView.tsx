"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

export type CalItem = {
  id: string;
  title: string;
  category: string;
  date: string;
  status: "expired" | "soon" | "safe";
};

const dot = { expired: "bg-error", soon: "bg-amber-500", safe: "bg-success" };
const chip = {
  expired: "bg-error-container text-error",
  soon: "bg-warning-container text-warning",
  safe: "bg-success-container text-success",
};
const label = { expired: "Date passed", soon: "Coming soon", safe: "Still safe" };
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const week = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n: number) => String(n).padStart(2, "0");

export default function CalendarView({ items, today }: { items: CalItem[]; today: string }) {
  const [ty, tm] = today.split("-").map(Number);
  const [year, setYear] = useState(ty);
  const [month, setMonth] = useState(tm - 1);
  const [selected, setSelected] = useState(today);

  function move(delta: number) {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  const first = new Date(year, month, 1).getDay();
  const total = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array<null>(first).fill(null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];
  const keyOf = (d: number) => `${year}-${pad(month + 1)}-${pad(d)}`;
  const onDate = (k: string) => items.filter((i) => i.date === k);
  const selectedItems = onDate(selected);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section className="rounded-xl border border-outline-variant bg-white lg:col-span-2">
        <div className="flex items-center justify-between border-b border-outline-variant px-4 py-3">
          <h2 className="font-display text-lg font-semibold">
            {months[month]} {year}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => move(-1)}
              className="rounded-lg border border-outline-variant p-1.5 transition-colors hover:bg-surface-low"
              aria-label="Previous month"
            >
              <ChevronLeft size={18} className="rtl:rotate-180" />
            </button>
            <button
              onClick={() => move(1)}
              className="rounded-lg border border-outline-variant p-1.5 transition-colors hover:bg-surface-low"
              aria-label="Next month"
            >
              <ChevronRight size={18} className="rtl:rotate-180" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b border-outline-variant bg-surface-low text-center text-xs font-medium text-on-surface-variant">
          {week.map((w) => (
            <div key={w} className="py-2">
              {w}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {cells.map((d, idx) => {
            if (d === null) return <div key={idx} className="min-h-14 border-b border-e border-outline-variant bg-surface-low/50 sm:min-h-20" />;
            const k = keyOf(d);
            const list = onDate(k);
            const isToday = k === today;
            const isSel = k === selected;
            return (
              <button
                key={idx}
                onClick={() => setSelected(k)}
                className={`min-h-14 border-b border-e border-outline-variant p-1.5 text-start align-top transition-colors hover:bg-surface-low sm:min-h-20 ${
                  isSel ? "bg-secondary-container/50 ring-2 ring-inset ring-secondary" : ""
                }`}
              >
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs ${
                    isToday ? "bg-secondary text-white" : ""
                  }`}
                >
                  {d}
                </span>
                <div className="mt-1 space-y-0.5">
                  {list.slice(0, 2).map((i) => (
                    <div key={i.id} className="flex items-center gap-1 text-[10px] leading-tight">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot[i.status]}`} />
                      <span className="hidden truncate sm:inline">{i.title}</span>
                    </div>
                  ))}
                  {list.length > 2 && (
                    <p className="text-[10px] text-on-surface-variant">+{list.length - 2} more</p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-outline-variant bg-white p-4">
        <p className="text-xs uppercase text-on-surface-variant">Selected date</p>
        <h2 className="mb-4 font-display text-lg font-semibold">{selected}</h2>
        <ul className="space-y-3">
          {selectedItems.map((i) => (
            <li key={i.id}>
              <Link
                href={`/reminders/${i.id}`}
                className="group flex items-center justify-between gap-3 rounded-lg border border-outline-variant p-3 text-sm transition-colors hover:border-secondary hover:bg-surface-low"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium group-hover:text-secondary">{i.title}</p>
                  <p className="mt-1 text-xs text-on-surface-variant">{i.category}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${chip[i.status]}`}>
                    {label[i.status]}
                  </span>
                  <ChevronRight size={16} className="rtl:rotate-180 text-outline transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            </li>
          ))}
          {selectedItems.length === 0 && (
            <li className="text-sm text-on-surface-variant">No reminders on this date.</li>
          )}
        </ul>
        <Link
          href="/reminders/new"
          className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-secondary"
        >
          <Plus size={16} /> Add Reminder
        </Link>
      </section>
    </div>
  );
}

