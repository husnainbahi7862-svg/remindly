import { NextResponse, after } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ ok: false, message: "Email zaroori hai." }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || user.verified) {
      return NextResponse.json({ ok: false, message: "Account nahi mila ya pehle se verify hai." }, { status: 404 });
    }
    if (user.otpSentAt && Date.now() - user.otpSentAt.getTime() < 30 * 1000) {
      return NextResponse.json({ ok: false, message: "Thori der ruk kar dobara koshish karein." }, { status: 429 });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    user.otpHash = await bcrypt.hash(code, 8);
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    user.otpSentAt = new Date();
    await user.save();

    const to = user.email;
    after(() =>
      sendMail(
        to,
        "Your new Remindly verification code",
        `<p>Your new Remindly verification code is:</p><h2 style="letter-spacing:4px">${code}</h2><p>It expires in 10 minutes.</p>`
      ).catch((e) => console.error("Email fail:", e))
    );

    return NextResponse.json({ ok: true, message: "Naya code bhej diya jayega." });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Server ka masla.", error: String(error) }, { status: 500 });
  }
}
