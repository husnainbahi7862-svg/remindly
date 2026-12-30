import { connectDB } from "@/lib/db";
import { getStatus } from "@/lib/reminders";
import Reminder from "@/models/Reminder";
import ReminderJob from "@/models/ReminderJob";
import NotificationLog from "@/models/NotificationLog";

export type JobInfo = {
  label: string;
  sendAt: string;
  status: "pending" | "processing" | "sent" | "failed";
  error: string;
};

export type ReportReminder = {
  id: string;
  title: string;
  category: string;
  dueDate: string;
  status: "expired" | "soon" | "safe";
  channels: string[];
  people: { email: string; phone: string }[];
  message: string;
  notes: string;
  createdAt: string;
  jobs: JobInfo[];
};

export type Delivery = {
  title: string;
  category: string;
  channel: string;
  to: string;
  status: "Sent" | "Failed";
  error: string;
  at: string;
};

export type ReportData = {
  name: string;
  from: string;
  to: string;
  totals: {
    all: number;
    createdThisWeek: number;
    sent: number;
    failed: number;
    soon: number;
    expired: number;
    safe: number;
    scheduledAhead: number;
  };
  reminders: ReportReminder[];
  deliveries: Delivery[];
};

type RLean = {
  _id: unknown;
  title: string;
  category: string;
  dueDate: Date;
  useEmail: boolean;
  useSms: boolean;
  people?: { email?: string; phone?: string }[];
  message?: string;
  notes?: string;
  createdAt: Date;
};
type JLean = {
  reminderId: unknown;
  label: string;
  sendAt: Date;
  status: JobInfo["status"];
  lastError?: string;
};
type LLean = {
  title: string;
  category?: string;
  channel: string;
  to: string;
  status: "Sent" | "Failed";
  error?: string;
  createdAt: Date;
};

const fmtDay = (d: Date) =>
  d.toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric" });

export async function loadReport(userId: string, name: string): Promise<ReportData> {
  await connectDB();
  const now = new Date();
  const since = new Date(now.getTime() - 7 * 86400000);

  const rems = await Reminder.find({ userId }).sort({ dueDate: 1 }).lean<RLean[]>();
  const ids = rems.map((r) => r._id);
  const jobs = ids.length
    ? await ReminderJob.find({ reminderId: { $in: ids } }).sort({ sendAt: 1 }).lean<JLean[]>()
    : [];
  const logs = await NotificationLog.find({ userId, createdAt: { $gte: since } })
    .sort({ createdAt: -1 })
    .limit(200)
    .lean<LLean[]>();

  const byRem = new Map<string, JobInfo[]>();
  for (const j of jobs) {
    const k = String(j.reminderId);
    const arr = byRem.get(k) ?? [];
    arr.push({
      label: j.label,
      sendAt: new Date(j.sendAt).toISOString(),
      status: j.status,
      error: j.lastError ?? "",
    });
    byRem.set(k, arr);
  }

  const reminders: ReportReminder[] = rems.map((r) => {
    const iso = new Date(r.dueDate).toISOString();
    return {
      id: String(r._id),
      title: r.title,
      category: String(r.category),
      dueDate: iso,
      status: getStatus(iso),
      channels: [...(r.useEmail ? ["Email"] : []), ...(r.useSms ? ["SMS"] : [])],
      people: (r.people ?? []).map((p) => ({ email: p.email ?? "", phone: p.phone ?? "" })),
      message: r.message ?? "",
      notes: r.notes ?? "",
      createdAt: new Date(r.createdAt).toISOString(),
      jobs: byRem.get(String(r._id)) ?? [],
    };
  });

  const deliveries: Delivery[] = logs.map((l) => ({
    title: l.title,
    category: l.category ?? "",
    channel: l.channel,
    to: l.to,
    status: l.status,
    error: l.error ?? "",
    at: new Date(l.createdAt).toISOString(),
  }));

  return {
    name,
    from: fmtDay(since),
    to: fmtDay(now),
    totals: {
      all: reminders.length,
      createdThisWeek: rems.filter((r) => new Date(r.createdAt) >= since).length,
      sent: deliveries.filter((x) => x.status === "Sent").length,
      failed: deliveries.filter((x) => x.status === "Failed").length,
      soon: reminders.filter((r) => r.status === "soon").length,
      expired: reminders.filter((r) => r.status === "expired").length,
      safe: reminders.filter((r) => r.status === "safe").length,
      scheduledAhead: jobs.filter((j) => j.status === "pending" || j.status === "processing").length,
    },
    reminders,
    deliveries,
  };
}
