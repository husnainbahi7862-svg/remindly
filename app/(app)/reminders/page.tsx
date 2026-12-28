import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Plus } from "lucide-react";
import { daysLeft, getStatus, getUserReminders, whenText } from "@/lib/reminders";
import { readSession } from "@/lib/auth";
import RemindersTable, { type Row } from "@/components/RemindersTable";

async function Content() {
  await connection();
  const uid = await readSession();
  const list = uid ? await getUserReminders(uid) : [];
  const rows: Row[] = list.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    channels: r.channels,
    recipients: r.recipients,
    dueDate: new Date(r.dueDate).toLocaleString("en-GB", {
      timeZone: "Asia/Karachi",
      dateStyle: "medium",
      timeStyle: "short",
    }),
    days: daysLeft(r.dueDate),
    when: whenText(r.dueDate),
    status: getStatus(r.dueDate),
  }));
  return <RemindersTable rows={rows} />;
}

export default function RemindersPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">All Reminders</h1>
          <p className="text-sm text-on-surface-variant">Search, filter and review all your reminders.</p>
        </div>
        <Link
          href="/reminders/new"
          className="flex shrink-0 items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary"
        >
          <Plus size={16} /> <span className="hidden sm:inline">Add Reminder</span>
        </Link>
      </div>
      <Suspense fallback={<p className="text-sm text-on-surface-variant">Loading...</p>}>
        <Content />
      </Suspense>
    </div>
  );
}
