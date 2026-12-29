import { getStatus, whenText, type ReminderItem } from "@/lib/reminders";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function section(title: string, color: string, items: ReminderItem[], extra: number, empty: string, link: string) {
  const rows = items.length
    ? items
        .map(
          (r) =>
            `<tr><td style="padding:8px 0;border-bottom:1px solid #eee"><a href="${link}/reminders/${r.id}" style="color:#131b2e;text-decoration:none;font-weight:600">${esc(r.title)}</a><br><span style="color:#666;font-size:12px">${esc(r.category)}</span></td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;color:#666;font-size:13px;white-space:nowrap">${whenText(r.dueDate)}</td></tr>`
        )
        .join("")
    : `<tr><td style="padding:8px 0;color:#666;font-size:13px">${empty}</td></tr>`;
  const more = extra > 0 ? `<p style="color:#666;font-size:12px;margin:6px 0 0">and ${extra} more</p>` : "";
  return `<h3 style="margin:24px 0 4px;color:${color}">${title}</h3><table width="100%" cellspacing="0" cellpadding="0">${rows}</table>${more}`;
}

export function buildSummary(name: string, items: ReminderItem[], link: string) {
  const now = Date.now();
  const soonAll = items
    .filter((r) => getStatus(r.dueDate) === "soon")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const passedAll = items
    .filter((r) => getStatus(r.dueDate) === "expired" && now - new Date(r.dueDate).getTime() <= 30 * 86400000)
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  const safeAll = items
    .filter((r) => getStatus(r.dueDate) === "safe")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const soon = soonAll.slice(0, 10);
  const passed = passedAll.slice(0, 10);
  const safe = safeAll.slice(0, 3);

  const subject = `Your Remindly weekly summary: ${soonAll.length} coming soon, ${passedAll.length} passed`;
  const html =
    `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#131b2e">` +
    `<h2 style="margin:0 0 4px">Your weekly summary</h2>` +
    `<p style="margin:0;color:#666">Hello ${esc(name)}, here is what needs your attention.</p>` +
    `<p style="margin:16px 0;padding:12px;background:#f3f5ff;border-radius:8px;font-size:14px"><b>${soonAll.length}</b> coming soon &nbsp;|&nbsp; <b>${passedAll.length}</b> date passed &nbsp;|&nbsp; <b>${safeAll.length}</b> still safe</p>` +
    section("Coming soon (next 30 days)", "#904d00", soon, soonAll.length - soon.length, "Nothing is coming up.", link) +
    section("Date passed (last 30 days)", "#bf0715", passed, passedAll.length - passed.length, "Nothing has passed.", link) +
    section("Still safe (nearest)", "#006c4a", safe, safeAll.length - safe.length, "No other reminders.", link) +
    `<p style="margin:28px 0 0"><a href="${link}/dashboard" style="background:#4b41e1;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-size:14px">Open Remindly</a></p>` +
    `<p style="color:#999;font-size:12px;margin-top:24px">You get this email because weekly summary is on in your Remindly settings.</p>` +
    `</div>`;

  return { subject, html };
}
