import { connectDB } from "@/lib/db";
import Reminder from "@/models/Reminder";

export type Category = "Document" | "Medicine" | "Stock" | "Bill" | "Event";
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
    category: d.category as Category,
    dueDate: new Date(d.dueDate).toISOString(),
    channels: [...(d.useEmail ? (["Email"] as const) : []), ...(d.useSms ? (["SMS"] as const) : [])],
    recipients: d.people?.length ?? 0,
  }));
}

export function daysLeft(dueDate: string) {
  return Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86400000);
}

export function getStatus(dueDate: string): Status {
  const d = daysLeft(dueDate);
  if (d < 0) return "expired";
  if (d <= 30) return "soon";
  return "safe";
}
