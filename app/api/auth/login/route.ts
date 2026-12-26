import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { createSession } from "@/lib/auth";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ ok: false, message: "Please enter your email and password." }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    const valid = user ? await bcrypt.compare(String(password), user.passwordHash) : false;
    if (!user || !valid) {
      return NextResponse.json({ ok: false, message: "Incorrect email or password." }, { status: 401 });
    }
    if (!user.verified) {
      return NextResponse.json({ ok: false, needsVerify: true, message: "Please verify your email first." }, { status: 403 });
    }

    await createSession(String(user._id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}

