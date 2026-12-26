import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { createSession } from "@/lib/auth";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const { email, code } = await req.json();
    if (!email || !code) {
      return NextResponse.json({ ok: false, message: "Email and code are required." }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      return NextResponse.json({ ok: false, message: "Account not found. Please register again." }, { status: 404 });
    }
    if (!user.otpHash || !user.otpExpires || user.otpExpires < new Date()) {
      return NextResponse.json({ ok: false, message: "This code has expired. Please request a new one." }, { status: 400 });
    }

    const match = await bcrypt.compare(String(code), user.otpHash);
    if (!match) {
      return NextResponse.json({ ok: false, message: "The code is incorrect." }, { status: 400 });
    }

    user.verified = true;
    user.otpHash = "";
    user.otpExpires = undefined;
    await user.save();
    await createSession(String(user._id));

    return NextResponse.json({ ok: true, message: "Email verified." });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}

