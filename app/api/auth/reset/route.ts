import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const { email, code, password } = await req.json();
    if (!email || !code || !password) {
      return NextResponse.json({ ok: false, message: "Email, code and new password are required." }, { status: 400 });
    }
    if (String(password).length < 8) {
      return NextResponse.json({ ok: false, message: "Password must be at least 8 characters." }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || !user.resetHash || !user.resetExpires || user.resetExpires < new Date()) {
      return NextResponse.json({ ok: false, message: "The code is incorrect or has expired. Please request a new one." }, { status: 400 });
    }

    const match = await bcrypt.compare(String(code), user.resetHash);
    if (!match) {
      user.resetAttempts = (user.resetAttempts ?? 0) + 1;
      if (user.resetAttempts >= 5) {
        user.resetHash = "";
        user.resetExpires = undefined;
      }
      await user.save();
      return NextResponse.json({ ok: false, message: "The code is incorrect." }, { status: 400 });
    }

    user.passwordHash = await bcrypt.hash(String(password), 10);
    user.verified = true;
    user.resetHash = "";
    user.resetExpires = undefined;
    user.resetAttempts = 0;
    await user.save();

    return NextResponse.json({ ok: true, message: "Password changed. You can log in now." });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}

