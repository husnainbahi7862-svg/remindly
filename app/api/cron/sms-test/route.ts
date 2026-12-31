import { NextResponse } from "next/server";
import { normalizePhone, sendSms } from "@/lib/sms";

function authorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return new URL(req.url).searchParams.get("key") === secret;
}

export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  const to = normalizePhone(new URL(req.url).searchParams.get("to") ?? "");
  if (!to) {
    return NextResponse.json({ ok: false, message: "Add &to=03001234567 to the link." }, { status: 400 });
  }
  try {
    const result = await sendSms([to], "Remindly test SMS. If you can read this, the SMS gateway works.");
    return NextResponse.json({ ok: true, to, result });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}
