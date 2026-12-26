import { Suspense } from "react";
import { connection } from "next/server";
import { getStatus, getUserReminders } from "@/lib/reminders";
import { readSession } from "@/lib/auth";
import CalendarView, { type CalItem } from "@/components/CalendarView";

async function Content() {
  await connection();
  const uid = await readSession();
  const list = uid ? await getUserReminders(uid) : [];
  const items: CalItem[] = list.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    date: r.dueDate.slice(0, 10),
    status: getStatus(r.dueDate),
  }));
  const today = new Date().toISOString().slice(0, 10);
  return <CalendarView items={items} today={today} />;
}

export default function CalendarPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Calendar</h1>
        <p className="text-sm text-on-surface-variant">
          All your reminders and expiry dates in one place.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-on-surface-variant">Loading...</p>}>
        <Content />
      </Suspense>
    </div>
  );
}

