import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { readSession } from "@/lib/auth";
import Reminder from "@/models/Reminder";
import ReminderJob from "@/models/ReminderJob";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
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
