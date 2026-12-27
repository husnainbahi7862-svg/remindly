import { Suspense } from "react";
import { connection } from "next/server";
import HistoryView, { type Entry } from "@/components/HistoryView";
import { readSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import NotificationLog from "@/models/NotificationLog";

type LogLean = {
  _id: unknown;
  title: string;
  category: string;
  channel: "Email" | "SMS";
  to: string;
  status: "Sent" | "Failed";
  error?: string;
  createdAt: Date;
};

async function Content() {
  await connection();
  const uid = await readSession();
  let entries: Entry[] = [];
  if (uid) {
    await connectDB();
    const logs = await NotificationLog.find({ userId: uid }).sort({ createdAt: -1 }).limit(100).lean<LogLean[]>();
    entries = logs.map((l) => ({
      id: String(l._id),
      title: l.title,
      category: l.category,
      channel: l.channel,
      to: l.to,
      status: l.status,
      note: l.status === "Failed" ? String(l.error ?? "").slice(0, 60) : "",
      time: new Date(l.createdAt).toLocaleString("en-GB", {
        timeZone: "Asia/Karachi",
        dateStyle: "medium",
        timeStyle: "short",
      }),
    }));
  }
  return <HistoryView entries={entries} />;
}

export default function HistoryPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Reminder History</h1>
        <p className="text-sm text-on-surface-variant">A record of every reminder that was sent or failed.</p>
      </div>
      <Suspense fallback={<p className="text-sm text-on-surface-variant">Loading...</p>}>
        <Content />
      </Suspense>
    </div>
  );
}
