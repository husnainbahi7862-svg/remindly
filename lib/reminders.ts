import { connectDB } from "@/lib/db";
import Reminder from "@/models/Reminder";

export type Category = string;
export type Status = "expired" | "soon" | "safe";

export type ReminderItem = {
  id: string;
  title: string;
  category: Category;
  dueDate: string;
  channels: ("Email" | "SMS")[];
  recipients: number;
};

export async function getUserReminders(userId: string): Promise<ReminderItem[]> {
  await connectDB();
  const docs = await Reminder.find({ userId }).sort({ dueDate: 1 }).lean();
  return docs.map((d) => ({
    id: String(d._id),
    title: d.title,
    category: String(d.category),
    dueDate: new Date(d.dueDate).toISOString(),
    channels: [...(d.useEmail ? (["Email"] as const) : []), ...(d.useSms ? (["SMS"] as const) : [])],
    recipients: d.people?.length ?? 0,
  }));
}

export function daysLeft(dueDate: string) {
  return Math.floor((new Date(dueDate).getTime() - Date.now()) / 86400000);
}

export function getStatus(dueDate: string): Status {
  const diff = new Date(dueDate).getTime() - Date.now();
  if (diff < 0) return "expired";
  if (diff <= 30 * 86400000) return "soon";
  return "safe";
}

export function whenText(dueDate: string) {
  const diff = new Date(dueDate).getTime() - Date.now();
  const abs = Math.abs(diff);
  const minutes = Math.round(abs / 60000);
  if (minutes < 1) return "now";
  let t: string;
  if (minutes < 60) {
    t = `${minutes} min`;
  } else if (minutes < 1440) {
    const h = Math.round(minutes / 60);
    t = `${h} hour${h === 1 ? "" : "s"}`;
  } else {
    const d = Math.floor(abs / 86400000);
    t = `${d} day${d === 1 ? "" : "s"}`;
  }
  return diff < 0 ? `${t} ago` : `in ${t}`;
}
