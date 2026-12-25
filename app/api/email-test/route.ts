import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mail";

export async function GET() {
  try {
    await sendMail(
      process.env.EMAIL_USER as string,
      "Remindly test email",
      "<p>Agar ye email aap ko mili to email bhejna kaam kar raha hai.</p>"
    );
    return NextResponse.json({ ok: true, message: "Test email bhej di gayi. Inbox aur spam dekho." });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Email fail", error: String(error) }, { status: 500 });
  }
}
