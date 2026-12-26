import { NextResponse, after } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    const generic = { ok: true, message: "If this email is registered, a code has been sent." };
    if (!email) return NextResponse.json({ ok: false, message: "Please enter your email." }, { status: 400 });

    await connectDB();
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return NextResponse.json(generic);
    if (user.resetSentAt && Date.now() - user.resetSentAt.getTime() < 30 * 1000) {
      return NextResponse.json({ ok: false, message: "Please wait a moment and try again." }, { status: 429 });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    user.resetHash = await bcrypt.hash(code, 8);
    user.resetExpires = new Date(Date.now() + 10 * 60 * 1000);
    user.resetSentAt = new Date();
    user.resetAttempts = 0;
    await user.save();

    const to = user.email;
    after(() =>
      sendMail(
        to,
        "Reset your Remindly password",
        `<p>Your Remindly password reset code is:</p><h2 style="letter-spacing:4px">${code}</h2><p>It expires in 10 minutes. If you did not ask for this, please ignore this email.</p>`
      ).catch((e) => console.error("Email fail:", e))
    );

    return NextResponse.json(generic);
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}

