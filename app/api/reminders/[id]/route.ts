import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { readSession } from "@/lib/auth";
import { jobTimes } from "@/lib/jobs";
import { parseReminderInput } from "@/lib/reminder-input";
import Reminder from "@/models/Reminder";
import ReminderJob from "@/models/ReminderJob";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const uid = await readSession();
    if (!uid) return NextResponse.json({ ok: false, message: "Please log in first." }, { status: 401 });

    const { id } = await params;
    const parsed = parseReminderInput(await req.json());
    if (parsed.error || !parsed.data) {
      return NextResponse.json({ ok: false, message: parsed.error }, { status: 400 });
    }
    const d = parsed.data;

    await connectDB();
    const doc = await Reminder.findOneAndUpdate({ _id: id, userId: uid }, d, { returnDocument: "after" });
    if (!doc) return NextResponse.json({ ok: false, message: "Reminder not found." }, { status: 404 });

    await ReminderJob.deleteMany({ reminderId: id, status: { $in: ["pending", "processing"] } });
    const times = jobTimes(d.dueDate, d.rules);
    if (times.length > 0) {
      await ReminderJob.insertMany(
        times.map((t) => ({ reminderId: doc._id, userId: uid, sendAt: t.sendAt, label: t.label }))
      );
    }

    return NextResponse.json({ ok: true, id, scheduled: times.length });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const uid = await readSession();
    if (!uid) return NextResponse.json({ ok: false, message: "Please log in first." }, { status: 401 });

    const { id } = await params;
    await connectDB();
    const result = await Reminder.deleteOne({ _id: id, userId: uid });
    if (result.deletedCount === 0) {
      return NextResponse.json({ ok: false, message: "Reminder not found." }, { status: 404 });
    }
    await ReminderJob.deleteMany({ reminderId: id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}
