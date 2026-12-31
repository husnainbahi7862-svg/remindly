import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import { whenText } from "@/lib/reminders";
import type { ReportData, ReportReminder, JobInfo } from "@/lib/report-data";

type Col = ReturnType<typeof rgb>;
type Part = { text: string; color?: Col };
type Row = { label: string; parts: Part[] };

const W = 595.28;
const H = 841.89;
const M = 40;
const CW = W - 2 * M;

const col = {
  navy: rgb(0.075, 0.106, 0.18),
  indigo: rgb(0.294, 0.255, 0.882),
  ink: rgb(0.043, 0.11, 0.188),
  mute: rgb(0.4, 0.42, 0.48),
  line: rgb(0.84, 0.86, 0.9),
  pale: rgb(0.953, 0.961, 1),
  white: rgb(1, 1, 1),
  green: rgb(0, 0.424, 0.29),
  red: rgb(0.749, 0.027, 0.082),
  amber: rgb(0.565, 0.302, 0),
};

const MAP: Record<string, string> = {
  "\u2018": "'",
  "\u2019": "'",
  "\u201C": '"',
  "\u201D": '"',
  "\u2013": "-",
  "\u2014": "-",
  "\u2026": "...",
  "\u00A0": " ",
  "\u202F": " ",
};

function clean(s: string) {
  return String(s ?? "")
    .replace(/[\u2018\u2019\u201C\u201D\u2013\u2014\u2026\u00A0\u202F]/g, (c) => MAP[c])
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, "?");
}

function wrap(text: string, font: PDFFont, size: number, max: number): string[] {
  const words = clean(text).split(" ").filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w0 of words) {
    let w = w0;
    while (font.widthOfTextAtSize(w, size) > max) {
      let n = w.length;
      while (n > 1 && font.widthOfTextAtSize(w.slice(0, n), size) > max) n--;
      if (cur) {
        lines.push(cur);
        cur = "";
      }
      lines.push(w.slice(0, n));
      w = w.slice(n);
    }
    if (!w) continue;
    const trial = cur ? `${cur} ${w}` : w;
    if (font.widthOfTextAtSize(trial, size) <= max) {
      cur = trial;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [""];
}

function fit(t: string, font: PDFFont, size: number, max: number) {
  let s = clean(t);
  if (font.widthOfTextAtSize(s, size) <= max) return s;
  while (s.length > 1 && font.widthOfTextAtSize(`${s}...`, size) > max) s = s.slice(0, -1);
  return `${s}...`;
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" });

const remStatus: Record<ReportReminder["status"], { text: string; color: Col }> = {
  expired: { text: "Date passed", color: col.red },
  soon: { text: "Coming soon", color: col.amber },
  safe: { text: "Still safe", color: col.green },
};

const jobStatus: Record<JobInfo["status"], { text: string; color: Col }> = {
  pending: { text: "Scheduled", color: col.indigo },
  processing: { text: "Sending", color: col.amber },
  sent: { text: "Sent", color: col.green },
  failed: { text: "Failed", color: col.red },
};

export async function buildReportPdf(d: ReportData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle("Remindly weekly report");
  doc.setAuthor("Remindly");
  const reg = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  let page = doc.addPage([W, H]);
  let y = H - M;

  const newPage = () => {
    page = doc.addPage([W, H]);
    y = H - M;
  };
  const ensure = (h: number) => {
    if (y - h < M + 14) newPage();
  };
  const put = (t: string, x: number, yy: number, size: number, font: PDFFont, color: Col = col.ink) => {
    page.drawText(clean(t), { x, y: yy, size, font, color });
  };

  // ---- header band
  const soft = rgb(0.78, 0.84, 0.98);
  page.drawRectangle({ x: 0, y: H - 96, width: W, height: 96, color: col.navy });
  put("Remindly", M, H - 46, 24, bold, col.white);
  put("Weekly report", M, H - 68, 12, reg, soft);
  const range = clean(`${d.from} - ${d.to}`);
  put(range, W - M - bold.widthOfTextAtSize(range, 11), H - 46, 11, bold, col.white);
  const who = clean(`Prepared for ${d.name}`);
  put(who, W - M - reg.widthOfTextAtSize(who, 10), H - 68, 10, reg, soft);
  y = H - 96 - 28;

  // ---- helpers
  const heading = (t: string, sub?: string) => {
    ensure(52);
    put(t, M, y - 14, 14, bold, col.indigo);
    y -= 20;
    if (sub) {
      put(sub, M, y - 8, 9, reg, col.mute);
      y -= 14;
    }
    page.drawLine({ start: { x: M, y: y - 2 }, end: { x: W - M, y: y - 2 }, thickness: 0.8, color: col.line });
    y -= 14;
  };

  const box = (x: number, top: number, w: number, label: string, value: number, color: Col) => {
    page.drawRectangle({ x, y: top - 52, width: w, height: 52, color: col.pale });
    put(label, x + 10, top - 18, 9, reg, col.mute);
    put(String(value), x + 10, top - 43, 20, bold, color);
  };

  const tableHeader = (cols: { t: string; w: number }[]) => {
    ensure(26);
    page.drawRectangle({ x: M, y: y - 18, width: CW, height: 18, color: col.pale });
    let x = M + 8;
    for (const c of cols) {
      put(c.t.toUpperCase(), x, y - 12, 7.5, bold, col.mute);
      x += c.w;
    }
    y -= 18;
  };

  const tableRow = (cells: { t: string; w: number; c?: Col; b?: boolean }[], note?: string) => {
    ensure(note ? 34 : 22);
    let x = M + 8;
    for (const c of cells) {
      const f = c.b ? bold : reg;
      put(fit(c.t, f, 9, c.w - 8), x, y - 13, 9, f, c.c ?? col.ink);
      x += c.w;
    }
    y -= 18;
    if (note) {
      put(fit(note, reg, 8, CW - 16), M + 8, y - 8, 8, reg, col.red);
      y -= 12;
    }
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.5, color: col.line });
  };

  const card = (r: ReportReminder) => {
    const PAD = 12;
    const LW = 82;
    const FS = 9.5;
    const LH = 12.5;
    const valueW = CW - 2 * PAD - LW;

    const rows: Row[] = [];
    rows.push({ label: "Category", parts: [{ text: r.category }] });
    rows.push({ label: "Due", parts: [{ text: `${fmt(r.dueDate)} (${whenText(r.dueDate)})` }] });
    rows.push({ label: "Notify by", parts: [{ text: r.channels.length ? r.channels.join(" + ") : "No channel" }] });

    const ppl = r.people
      .slice(0, 5)
      .map((p, i) => ({ text: `${i + 1}. ${[p.email, p.phone].filter(Boolean).join("   |   ")}` }));
    rows.push({ label: "Who gets it", parts: ppl.length ? ppl : [{ text: "Nobody added", color: col.mute }] });

    const jb = r.jobs.slice(0, 6).map((j) => ({
      text: `${j.label} - ${fmt(j.sendAt)} - ${jobStatus[j.status].text}${
        j.status === "failed" && j.error ? ` (${j.error.slice(0, 50)})` : ""
      }`,
      color: jobStatus[j.status].color,
    }));
    rows.push({ label: "Reminder times", parts: jb.length ? jb : [{ text: "No reminder times were set", color: col.mute }] });

    rows.push({
      label: "Message",
      parts: [{ text: r.message ? r.message.slice(0, 300) : "Default message: This is a reminder from Remindly.", color: r.message ? col.ink : col.mute }],
    });
    if (r.notes) rows.push({ label: "Notes", parts: [{ text: r.notes.slice(0, 200) }] });
    rows.push({ label: "Added on", parts: [{ text: fmt(r.createdAt) }] });

    const laid = rows.map((row) => ({
      label: row.label,
      lines: row.parts.flatMap((p) =>
        wrap(p.text, reg, FS, valueW).map((t) => ({ t, c: p.color ?? col.ink }))
      ),
    }));
    const inner = laid.reduce((s, r2) => s + r2.lines.length * LH + 4, 0);
    const height = inner + 36;

    ensure(height + 10);
    const top = y;
    page.drawRectangle({ x: M, y: top - height, width: CW, height, color: col.white, borderColor: col.line, borderWidth: 0.8 });

    const st = remStatus[r.status];
    const chipW = bold.widthOfTextAtSize(st.text, 9);
    put(st.text, M + CW - PAD - chipW, top - PAD - 9, 9, bold, st.color);
    put(fit(r.title, bold, 12, CW - 2 * PAD - chipW - 14), M + PAD, top - PAD - 10, 12, bold, col.ink);

    let yy = top - 40;
    for (const row of laid) {
      put(row.label, M + PAD, yy, 8.5, reg, col.mute);
      for (const ln of row.lines) {
        put(ln.t, M + PAD + LW, yy, FS, reg, ln.c);
        yy -= LH;
      }
      yy -= 4;
    }
    y = top - height - 10;
  };

  const more = (n: number) => {
    if (n <= 0) return;
    ensure(20);
    put(`and ${n} more`, M, y - 12, 9, reg, col.mute);
    y -= 22;
  };

  // ---- at a glance
  const t = d.totals;
  heading("At a glance", "All times are in Pakistan time.");
  ensure(130);
  const bw = (CW - 24) / 4;
  const row1: [string, number, Col][] = [
    ["Created this week", t.createdThisWeek, col.indigo],
    ["Emails sent this week", t.sent, col.green],
    ["Failed this week", t.failed, t.failed > 0 ? col.red : col.mute],
    ["Total reminders", t.all, col.ink],
  ];
  const row2: [string, number, Col][] = [
    ["Coming soon", t.soon, col.amber],
    ["Date passed", t.expired, col.red],
    ["Still safe", t.safe, col.green],
    ["Waiting to be sent", t.scheduledAhead, col.indigo],
  ];
  for (const items of [row1, row2]) {
    items.forEach(([label, value, color], i) => box(M + i * (bw + 8), y, bw, label, value, color));
    y -= 52 + 8;
  }
  y -= 8;

  // ---- deliveries
  heading("Reminders delivered this week", "Every send attempt made for your reminders in the last 7 days.");
  if (d.deliveries.length === 0) {
    ensure(24);
    put("Nothing was sent this week.", M, y - 10, 10, reg, col.mute);
    y -= 26;
  } else {
    tableHeader([
      { t: "When", w: 105 },
      { t: "Reminder", w: 150 },
      { t: "Sent to", w: 150 },
      { t: "Via", w: 45 },
      { t: "Status", w: 65 },
    ]);
    for (const x of d.deliveries.slice(0, 25)) {
      tableRow(
        [
          { t: fmt(x.at), w: 105 },
          { t: x.title, w: 150, b: true },
          { t: x.to, w: 150 },
          { t: x.channel, w: 45 },
          { t: x.status, w: 65, b: true, c: x.status === "Sent" ? col.green : col.red },
        ],
        x.status === "Failed" && x.error ? `Reason: ${x.error}` : undefined
      );
    }
    more(d.deliveries.length - 25);
    y -= 10;
  }

  // ---- coming soon
  const soon = d.reminders.filter((r) => r.status === "soon");
  heading("Coming soon (next 30 days)", "Full details of what you set up for each reminder.");
  if (soon.length === 0) {
    ensure(24);
    put("Nothing is coming up in the next 30 days.", M, y - 10, 10, reg, col.mute);
    y -= 26;
  } else {
    soon.slice(0, 12).forEach(card);
    more(soon.length - 12);
  }

  // ---- date passed
  const passed = d.reminders
    .filter((r) => r.status === "expired" && Date.now() - new Date(r.dueDate).getTime() <= 30 * 86400000)
    .reverse();
  heading("Date passed (last 30 days)", "Check that these were sent to everyone.");
  if (passed.length === 0) {
    ensure(24);
    put("Nothing has passed in the last 30 days.", M, y - 10, 10, reg, col.mute);
    y -= 26;
  } else {
    passed.slice(0, 10).forEach(card);
    more(passed.length - 10);
  }

  // ---- still safe
  const safe = d.reminders.filter((r) => r.status === "safe");
  heading("Still safe", "More than 30 days away, in order of date.");
  if (safe.length === 0) {
    ensure(24);
    put("No other reminders.", M, y - 10, 10, reg, col.mute);
    y -= 26;
  } else {
    tableHeader([
      { t: "Reminder", w: 200 },
      { t: "Category", w: 90 },
      { t: "Due", w: 150 },
      { t: "Notify", w: 75 },
    ]);
    for (const r of safe.slice(0, 15)) {
      tableRow([
        { t: r.title, w: 200, b: true },
        { t: r.category, w: 90 },
        { t: fmt(r.dueDate), w: 150 },
        { t: r.channels.join(" + ") || "None", w: 75 },
      ]);
    }
    more(safe.length - 15);
  }

  // ---- footer on every page
  const pages = doc.getPages();
  pages.forEach((p, i) => {
    p.drawText(clean(`Remindly weekly report - ${d.name}`), { x: M, y: 22, size: 8, font: reg, color: col.mute });
    const label = `Page ${i + 1} of ${pages.length}`;
    p.drawText(label, { x: W - M - reg.widthOfTextAtSize(label, 8), y: 22, size: 8, font: reg, color: col.mute });
  });

  return doc.save();
}

