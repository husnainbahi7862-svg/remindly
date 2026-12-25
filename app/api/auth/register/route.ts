import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import User from "@/models/User";

function makeCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function POST(req: Request) {
  try {
    const { name, email, phone, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ ok: false, message: "Naam, email aur password zaroori hain." }, { status: 400 });
    }
    if (String(password).length < 8) {
      return NextResponse.json({ ok: false, message: "Password kam az kam 8 harf ka ho." }, { status: 400 });
    }

    await connectDB();
    const mail = String(email).toLowerCase().trim();
    const existing = await User.findOne({ email: mail });
    if (existing && existing.verified) {
      return NextResponse.json({ ok: false, message: "Is email se account pehle se hai. Login karein." }, { status: 409 });
    }

    const code = makeCode();
    const otpHash = await bcrypt.hash(code, 8);
    const passwordHash = await bcrypt.hash(String(password), 10);
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    await User.findOneAndUpdate(
      { email: mail },
      { name, email: mail, phone: phone || "", passwordHash, verified: false, otpHash, otpExpires, otpSentAt: new Date() },
      { upsert: true, returnDocument: "after" }
    );

    await sendMail(
      mail,
      "Your Remindly verification code",
      `<p>Hello ${name},</p><p>Your Remindly verification code is:</p><h2 style="letter-spacing:4px">${code}</h2><p>It expires in 10 minutes. If you did not sign up, please ignore this email.</p>`
    );

    return NextResponse.json({ ok: true, message: "Code email par bhej diya gaya." });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Server ka masla.", error: String(error) }, { status: 500 });
  }
}
