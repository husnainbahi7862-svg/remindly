import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import Reminder from "@/models/Reminder";
import ReminderJob from "@/models/ReminderJob";
import NotificationLog from "@/models/NotificationLog";

type ReminderLean = {
  userId: unknown;
  title: string;
  notes?: string;
  message?: string;
  category: string;
  dueDate: Date;
  useEmail: boolean;
  people?: { email?: string; phone?: string }[];
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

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
    await connectDB();
    const summary = { processed: 0, sent: 0, retry: 0, failed: 0 };

    for (let i = 0; i < 50; i++) {
      const job = await ReminderJob.findOneAndUpdate(
        { status: "pending", sendAt: { $lte: new Date() } },
        { status: "processing" },
        { sort: { sendAt: 1 }, returnDocument: "after" }
      );
      if (!job) break;
      summary.processed++;

      const reminder = await Reminder.findById(job.reminderId).lean<ReminderLean>();
      if (!reminder) {
        job.status = "failed";
        job.lastError = "Reminder was deleted.";
        await job.save();
        summary.failed++;
        continue;
      }

      const emails = reminder.useEmail
        ? (reminder.people ?? []).map((p) => p.email ?? "").filter(Boolean)
        : [];
      if (emails.length === 0) {
        job.status = "failed";
        job.lastError = "No email recipients.";
        await job.save();
        summary.failed++;
        continue;
      }

      const due = new Date(reminder.dueDate).toLocaleString("en-GB", {
        timeZone: "Asia/Karachi",
        dateStyle: "medium",
        timeStyle: "short",
      });
      const custom = (reminder.message ?? "").trim();
      const subject = `Reminder: ${reminder.title}`;
      const html =
        (custom
          ? `<p style="font-size:16px">${esc(custom).replace(/\n/g, "<br>")}</p>`
          : `<p>This is a reminder from Remindly.</p>`) +
        `<h3>${esc(reminder.title)}</h3>` +
        `<p><b>Category:</b> ${esc(reminder.category)}<br><b>Due:</b> ${due} (Pakistan time)<br><b>Reminder time:</b> ${esc(job.label)}</p>` +
        `<p style="color:#666;font-size:12px">Sent by Remindly</p>`;

      let okCount = 0;
      let lastError = "";
      for (const to of emails) {
        try {
          await sendMail(to, subject, html);
          okCount++;
          await NotificationLog.create({
            userId: job.userId, reminderId: job.reminderId, title: reminder.title,
            category: reminder.category, channel: "Email", to, status: "Sent",
          });
        } catch (e) {
          lastError = String(e);
          await NotificationLog.create({
            userId: job.userId, reminderId: job.reminderId, title: reminder.title,
            category: reminder.category, channel: "Email", to, status: "Failed", error: lastError,
          });
        }
      }

      if (okCount > 0) {
        job.status = "sent";
        job.sentAt = new Date();
        summary.sent++;
      } else if (job.retryCount < 2) {
        job.status = "pending";
        job.retryCount += 1;
        job.sendAt = new Date(Date.now() + 5 * 60 * 1000);
        job.lastError = lastError;
        summary.retry++;
      } else {
        job.status = "failed";
        job.lastError = lastError;
        summary.failed++;
      }
      await job.save();
    }

    return NextResponse.json({ ok: true, ...summary });
  } catch (error) {
    return NextResponse.json({ ok: false, message: "Something went wrong on the server.", error: String(error) }, { status: 500 });
  }
}
