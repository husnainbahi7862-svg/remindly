import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { getUserReminders } from "@/lib/reminders";
import { buildSummary } from "@/lib/summary";
import User from "@/models/User";

export const maxDuration = 60;

type UserLean = { _id: unknown; name: string; email: string; lastSummaryAt?: Date };

function authorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  if (req.headers.get("authorization") === `Bearer ${secret}`) return true;
  return new URL(req.url).searchParams.get("key") === secret;
}

export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  try {
    const url = new URL(req.url);
    const force = url.searchParams.get("force") === "1";
    const link = url.origin;

    await connectDB();
    const users = await User.find({ verified: true, weeklySummary: { $ne: false } })
      .select("name email lastSummaryAt")
      .limit(25)
      .lean<UserLean[]>();

    const result = { checked: users.length, sent: 0, skipped: 0, failed: 0 };

    for (const u of users) {
      const recently = u.lastSummaryAt && Date.now() - new Date(u.lastSummaryAt).getTime() < 6 * 86400000;
      if (recently && !force) {
        result.skipped++;
        continue;
      }
      const items = await getUserReminders(String(u._id));
      if (items.length === 0) {
        result.skipped++;
        continue;
      }
      try {
        const { subject, html } = buildSummary(u.name, items, link);
        await sendMail(u.email, subject, html);
        await User.updateOne({ _id: u._id }, { lastSummaryAt: new Date() });
        result.sent++;
      } catch (e) {
        console.error("Summary email failed:", e);
        result.failed++;
      }
    }

    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}
