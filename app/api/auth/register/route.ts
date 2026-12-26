import { NextResponse, after } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { titleCase } from "@/lib/format";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const { firstName, lastName, email, phone, password } = await req.json();
    const first = String(firstName ?? "").trim();
    const last = String(lastName ?? "").trim();

    if (!first || !last || !email || !password) {
      return NextResponse.json(
        { ok: false, message: "First name, last name, email and password are required." },
        { status: 400 }
      );
    }
    if (String(password).length < 8) {
      return NextResponse.json({ ok: false, message: "Password must be at least 8 characters." }, { status: 400 });
    }

    await connectDB();
    const mail = String(email).toLowerCase().trim();
    const name = titleCase(`${first} ${last}`);
    const existing = await User.findOne({ email: mail });
    if (existing && existing.verified) {
      return NextResponse.json(
        { ok: false, message: "An account with this email already exists. Please log in." },
        { status: 409 }
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const [otpHash, passwordHash] = await Promise.all([bcrypt.hash(code, 8), bcrypt.hash(String(password), 10)]);

    await User.findOneAndUpdate(
      { email: mail },
      {
        name,
        email: mail,
        phone: phone || "",
        passwordHash,
        verified: false,
        otpHash,
        otpExpires: new Date(Date.now() + 10 * 60 * 1000),
        otpSentAt: new Date(),
      },
      { upsert: true }
    );

    after(() =>
      sendMail(
        mail,
        "Your Remindly verification code",
        `<p>Hello ${name},</p><p>Your Remindly verification code is:</p><h2 style="letter-spacing:4px">${code}</h2><p>It expires in 10 minutes. If you did not sign up, please ignore this email.</p>`
      ).catch((e) => console.error("Email fail:", e))
    );

    return NextResponse.json({ ok: true, message: "We are sending a code to your email." });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}
