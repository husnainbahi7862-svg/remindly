import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { readSession } from "@/lib/auth";
import { jobTimes } from "@/lib/jobs";
import { parseReminderInput } from "@/lib/reminder-input";
import Reminder from "@/models/Reminder";
import ReminderJob from "@/models/ReminderJob";

export async function POST(req: Request) {
  try {
    const uid = await readSession();
    if (!uid) return NextResponse.json({ ok: false, message: "Please log in first." }, { status: 401 });

    const parsed = parseReminderInput(await req.json());
    if (parsed.error || !parsed.data) {
      return NextResponse.json({ ok: false, message: parsed.error }, { status: 400 });
    }
    const d = parsed.data;

    await connectDB();
    const doc = await Reminder.create({ userId: uid, ...d });

    const times = jobTimes(d.dueDate, d.rules);
    if (times.length > 0) {
      await ReminderJob.insertMany(
        times.map((t) => ({ reminderId: doc._id, userId: uid, sendAt: t.sendAt, label: t.label }))
      );
    }

    return NextResponse.json({ ok: true, id: String(doc._id), scheduled: times.length });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}
