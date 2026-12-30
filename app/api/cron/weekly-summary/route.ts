import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { titleCase } from "@/lib/format";
import { loadReport } from "@/lib/report-data";
import { buildReportPdf } from "@/lib/report";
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
    const wantPdf = url.searchParams.get("pdf") === "1";
    const only = url.searchParams.get("email")?.toLowerCase().trim();
    const link = url.origin;

    await connectDB();

    if (wantPdf) {
      const target = only
        ? await User.findOne({ email: only, verified: true }).select("name email").lean<UserLean>()
        : await User.findOne({ verified: true }).select("name email").lean<UserLean>();
      if (!target) return NextResponse.json({ ok: false, message: "No user found." }, { status: 404 });
      const report = await loadReport(String(target._id), titleCase(target.name));
      const pdf = await buildReportPdf(report);
      return new NextResponse(new Blob([new Uint8Array(pdf)], { type: "application/pdf" }), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'inline; filename="remindly-weekly-report.pdf"',
        },
      });
    }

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
      try {
        const report = await loadReport(String(u._id), titleCase(u.name));
        if (report.reminders.length === 0) {
          result.skipped++;
          continue;
        }
        const { subject, html } = buildSummary(report, link);
        const pdf = await buildReportPdf(report);
        await sendMail(u.email, subject, html, [
          {
            filename: `remindly-weekly-report-${new Date().toISOString().slice(0, 10)}.pdf`,
            content: Buffer.from(pdf),
            contentType: "application/pdf",
          },
        ]);
        await User.updateOne({ _id: u._id }, { lastSummaryAt: new Date() });
        result.sent++;
      } catch (e) {
        console.error("Weekly report failed:", e);
        result.failed++;
      }
    }

    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}
