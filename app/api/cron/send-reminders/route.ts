import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { normalizePhone, sendSms } from "@/lib/sms";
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
  useSms: boolean;
  photoUrl?: string;
  people?: { email?: string; phone?: string }[];
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function authorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  if (req.headers.get("authorization") === `Bearer ${secret}`) return true;
  return new URL(req.url).searchParams.get("key") === secret;
}

function row(label: string, value: string) {
  return `<tr><td style="padding:6px 0;color:#6b7280;width:130px;vertical-align:top">${label}</td><td style="padding:6px 0">${value}</td></tr>`;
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

      const people = reminder.people ?? [];
      const emails = reminder.useEmail ? people.map((p) => p.email ?? "").filter(Boolean) : [];
      const phones = reminder.useSms
        ? Array.from(new Set(people.map((p) => normalizePhone(p.phone ?? "")).filter(Boolean)))
        : [];

      if (emails.length === 0 && phones.length === 0) {
        job.status = "failed";
        job.lastError = "No recipients.";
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

      const photo =
        reminder.photoUrl && reminder.photoUrl.startsWith("https://res.cloudinary.com/")
          ? reminder.photoUrl.replace("/upload/", "/upload/w_600,c_limit,q_auto,f_jpg/")
          : "";
      const imgHtml = photo
        ? `<p style="margin:0 0 14px"><img src="${photo}" alt="${esc(reminder.title)}" width="300" style="max-width:100%;height:auto;border-radius:8px;border:1px solid #e3e6f0"></p>`
        : "";

      const subject = `Reminder: ${reminder.title}`;
      const html =
        `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#131b2e">` +
        `<div style="background:#131b2e;padding:18px 22px;border-radius:12px 12px 0 0"><span style="color:#ffffff;font-size:18px;font-weight:700">Remindly</span></div>` +
        `<div style="border:1px solid #e3e6f0;border-top:0;border-radius:0 0 12px 12px;padding:22px">` +
        (custom
          ? `<p style="margin:0 0 16px;font-size:16px;line-height:1.5">${esc(custom).replace(/\n/g, "<br>")}</p>`
          : `<p style="margin:0 0 16px;font-size:15px;color:#5b6477">This is a reminder from Remindly.</p>`) +
        `<h2 style="margin:0 0 12px;font-size:20px">${esc(reminder.title)}</h2>` +
        imgHtml +
        `<table width="100%" cellspacing="0" cellpadding="0" style="font-size:14px">` +
        row("Category", esc(reminder.category)) +
        row("Due", `${due} (Pakistan time)`) +
        row("Reminder time", esc(job.label)) +
        `</table></div>` +
        `<p style="color:#9aa0ae;font-size:11px;text-align:center;margin:14px 0 0">Sent by Remindly</p></div>`;

      const smsText = (custom ? `${custom} - ${reminder.title}` : `Remindly: ${reminder.title} is due ${due}.`).slice(0, 300);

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
          lastError = String(e).slice(0, 200);
          await NotificationLog.create({
            userId: job.userId, reminderId: job.reminderId, title: reminder.title,
            category: reminder.category, channel: "Email", to, status: "Failed", error: lastError,
          });
        }
      }

      if (phones.length > 0) {
        try {
          await sendSms(phones, smsText);
          okCount += phones.length;
          for (const to of phones) {
            await NotificationLog.create({
              userId: job.userId, reminderId: job.reminderId, title: reminder.title,
              category: reminder.category, channel: "SMS", to, status: "Sent",
            });
          }
        } catch (e) {
          lastError = String(e).slice(0, 200);
          for (const to of phones) {
            await NotificationLog.create({
              userId: job.userId, reminderId: job.reminderId, title: reminder.title,
              category: reminder.category, channel: "SMS", to, status: "Failed", error: lastError,
            });
          }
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
