import { whenText } from "@/lib/reminders";
import type { ReportData } from "@/lib/report-data";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const tile = (label: string, value: number, color: string) =>
  `<td width="25%" style="padding:4px"><div style="background:#f3f5ff;border-radius:10px;padding:14px 6px;text-align:center"><div style="font-size:26px;font-weight:700;color:${color};line-height:1">${value}</div><div style="font-size:11px;color:#5b6477;margin-top:6px">${label}</div></div></td>`;

export function buildSummary(d: ReportData, link: string) {
  const t = d.totals;
  const next = d.reminders.filter((r) => r.status === "soon").slice(0, 3);

  const nextRows = next.length
    ? next
        .map(
          (r) =>
            `<tr><td style="padding:10px 0;border-bottom:1px solid #eceef5"><a href="${link}/reminders/${r.id}" style="color:#131b2e;text-decoration:none;font-weight:600;font-size:14px">${esc(r.title)}</a><div style="font-size:12px;color:#6b7280;margin-top:2px">${esc(r.category)}</div></td><td style="padding:10px 0;border-bottom:1px solid #eceef5;text-align:right;font-size:13px;color:#904d00;white-space:nowrap">${whenText(r.dueDate)}</td></tr>`
        )
        .join("")
    : `<tr><td style="padding:10px 0;font-size:13px;color:#6b7280">Nothing is coming up in the next 30 days.</td></tr>`;

  const alert =
    t.failed > 0
      ? `<div style="margin:18px 0 0;padding:12px 14px;background:#fff4e5;border-radius:8px;font-size:13px;color:#904d00"><b>${t.failed}</b> ${t.failed === 1 ? "delivery" : "deliveries"} failed this week. The attached PDF lists each one with the reason.</div>`
      : "";

  const subject = `Your Remindly weekly report: ${t.sent} sent, ${t.soon} coming soon`;

  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;color:#131b2e">` +
    `<div style="background:#131b2e;padding:22px 24px;border-radius:12px 12px 0 0"><div style="color:#ffffff;font-size:20px;font-weight:700">Remindly</div><div style="color:#c7d2f0;font-size:13px;margin-top:3px">Weekly report: ${esc(d.from)} - ${esc(d.to)}</div></div>` +
    `<div style="border:1px solid #e3e6f0;border-top:0;border-radius:0 0 12px 12px;padding:22px 24px">` +
    `<p style="margin:0 0 16px;font-size:15px">Hello ${esc(d.name)}, here is how your reminders did this week.</p>` +
    `<table width="100%" cellspacing="0" cellpadding="0"><tr>${tile("Created this week", t.createdThisWeek, "#4b41e1")}${tile("Emails sent this week", t.sent, "#006c4a")}${tile("Failed this week", t.failed, t.failed > 0 ? "#bf0715" : "#6b7280")}${tile("Total reminders", t.all, "#131b2e")}</tr></table>` +
    `<table width="100%" cellspacing="0" cellpadding="0" style="margin-top:4px"><tr>${tile("Coming soon", t.soon, "#904d00")}${tile("Date passed", t.expired, "#bf0715")}${tile("Still safe", t.safe, "#006c4a")}${tile("Waiting to be sent", t.scheduledAhead, "#4b41e1")}</tr></table>` +
    alert +
    `<h3 style="margin:26px 0 4px;font-size:15px">Next up</h3>` +
    `<table width="100%" cellspacing="0" cellpadding="0">${nextRows}</table>` +
    `<p style="margin:24px 0 0;font-size:13px;color:#5b6477">The full report is attached as a PDF. It has every detail you entered for each reminder: who gets it, the message, the reminder times and whether each one was sent.</p>` +
    `<p style="margin:20px 0 0"><a href="${link}/dashboard" style="background:#4b41e1;color:#ffffff;padding:11px 20px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:600">Open Remindly</a></p>` +
    `</div>` +
    `<p style="color:#9aa0ae;font-size:11px;text-align:center;margin:14px 0 0">You get this because the weekly report is on in your Remindly settings.</p>` +
    `</div>`;

  return { subject, html };
}

