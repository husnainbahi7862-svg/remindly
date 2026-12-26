import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { readSession } from "@/lib/auth";
import Reminder from "@/models/Reminder";

const CATEGORIES = ["Document", "Medicine", "Stock", "Bill", "Event"];

export async function POST(req: Request) {
  try {
    const uid = await readSession();
    if (!uid) return NextResponse.json({ ok: false, message: "Please log in first." }, { status: 401 });

    const b = await req.json();
    const title = String(b.title ?? "").trim();
    if (!title) return NextResponse.json({ ok: false, message: "Please enter a title." }, { status: 400 });
    if (!b.date) return NextResponse.json({ ok: false, message: "Please choose a date." }, { status: 400 });

    const due = new Date(`${b.date}T${b.time || "09:00"}:00+05:00`);
    if (Number.isNaN(due.getTime())) {
      return NextResponse.json({ ok: false, message: "The date or time is not valid." }, { status: 400 });
    }

    const rules = Array.isArray(b.rules)
      ? b.rules
          .map((r: { value: number; unit: string }) => ({ value: Number(r.value), unit: r.unit }))
          .filter((r: { value: number; unit: string }) => r.value > 0 && (r.unit === "days" || r.unit === "hours"))
      : [];

    const people = Array.isArray(b.people)
      ? b.people
          .map((p: { email?: string; phone?: string }) => ({
            email: String(p.email ?? "").trim().toLowerCase(),
            phone: String(p.phone ?? "").trim(),
          }))
          .filter((p: { email: string; phone: string }) => p.email || p.phone)
      : [];

    await connectDB();
    const doc = await Reminder.create({
      userId: uid,
      title,
      notes: String(b.notes ?? ""),
      category: CATEGORIES.includes(b.category) ? b.category : "Event",
      dueDate: due,
      rules,
      people,
      useEmail: Boolean(b.useEmail),
      useSms: Boolean(b.useSms),
      photoUrl: String(b.photoUrl ?? ""),
    });

    return NextResponse.json({ ok: true, id: String(doc._id) });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}

