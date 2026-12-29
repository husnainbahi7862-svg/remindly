import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { readSession } from "@/lib/auth";
import { titleCase } from "@/lib/format";
import User from "@/models/User";

export async function PATCH(req: Request) {
  try {
    const uid = await readSession();
    if (!uid) return NextResponse.json({ ok: false, message: "Please log in first." }, { status: 401 });

    const b = await req.json();
    await connectDB();
    const user = await User.findById(uid);
    if (!user) return NextResponse.json({ ok: false, message: "Account not found." }, { status: 404 });

    if (b.action === "profile") {
      const first = String(b.firstName ?? "").trim();
      const last = String(b.lastName ?? "").trim();
      if (!first || !last) {
        return NextResponse.json({ ok: false, message: "Please enter your first and last name." }, { status: 400 });
      }
      const name = titleCase(`${first} ${last}`);
      user.name = name;
      user.phone = String(b.phone ?? "").trim();
      await user.save();
      return NextResponse.json({ ok: true, name });
    }

    if (b.action === "prefs") {
      user.weeklySummary = Boolean(b.weeklySummary);
      await user.save();
      return NextResponse.json({ ok: true });
    }

    if (b.action === "password") {
      const current = String(b.currentPassword ?? "");
      const next = String(b.newPassword ?? "");
      if (next.length < 8) {
        return NextResponse.json({ ok: false, message: "New password must be at least 8 characters." }, { status: 400 });
      }
      if (!(await bcrypt.compare(current, user.passwordHash))) {
        return NextResponse.json({ ok: false, message: "Current password is incorrect." }, { status: 400 });
      }
      user.passwordHash = await bcrypt.hash(next, 10);
      await user.save();
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}
