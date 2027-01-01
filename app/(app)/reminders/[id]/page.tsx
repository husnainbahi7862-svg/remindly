import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil, Mail, MessageSquare } from "lucide-react";
import { readSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getStatus, whenText } from "@/lib/reminders";
import { ruleLabel, type Rule } from "@/lib/jobs";
import Reminder from "@/models/Reminder";
import ReminderJob from "@/models/ReminderJob";
import DeleteReminderButton from "@/components/DeleteReminderButton";

type ReminderLean = {
  title: string;
  notes?: string;
  message?: string;
  category: string;
  dueDate: Date;
  rules?: { value: number; unit: string }[];
  people?: { email?: string; phone?: string }[];
  useEmail: boolean;
  useSms: boolean;
  photoUrl?: string;
};
type JobLean = { _id: unknown; sendAt: Date; label: string; status: string; lastError?: string };

const fmt = (d: Date | string) =>
  new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" });

const statusChip = {
  expired: { text: "Date passed", cls: "bg-error-container text-error" },
  soon: { text: "Coming soon", cls: "bg-warning-container text-warning" },
  safe: { text: "Still safe", cls: "bg-success-container text-success" },
};
const jobChip: Record<string, { text: string; cls: string }> = {
  pending: { text: "Scheduled", cls: "bg-secondary-container text-on-secondary-container" },
  processing: { text: "Sending", cls: "bg-warning-container text-warning" },
  sent: { text: "Sent", cls: "bg-success-container text-success" },
  failed: { text: "Failed", cls: "bg-error-container text-error" },
};

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-outline-variant bg-white">
      <h2 className="border-b border-outline-variant px-4 py-3 font-display font-semibold">{title}</h2>
      <div className="space-y-3 p-4 text-sm">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
      <span className="w-32 shrink-0 text-on-surface-variant">{label}</span>
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

async function Content({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const uid = await readSession();
  if (!uid) notFound();

  await connectDB();
  let found: ReminderLean | null = null;
  try {
    found = await Reminder.findOne({ _id: id, userId: uid }).lean<ReminderLean>();
  } catch {
    found = null;
  }
  if (!found) notFound();
  const r = found as ReminderLean;

  const jobs = await ReminderJob.find({ reminderId: id }).sort({ sendAt: 1 }).lean<JobLean[]>();
  const iso = new Date(r.dueDate).toISOString();
  const st = statusChip[getStatus(iso)];
  const people = r.people ?? [];
  const rules = (r.rules ?? []).map((x) => ruleLabel({ value: x.value, unit: x.unit as Rule["unit"] }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link href="/reminders" className="mb-2 inline-flex items-center gap-1 text-sm text-secondary hover:underline">
            <ArrowLeft size={14} className="rtl:rotate-180" /> All Reminders
          </Link>
          <h1 className="break-words font-display text-2xl font-bold">{r.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-on-surface-variant">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${st.cls}`}>{st.text}</span>
            <span>{r.category}</span>
            <span>-</span>
            <span>{whenText(iso)}</span>
          </div>
        </div>
        <div className="flex gap-3">
          <Link
            href={`/reminders/${id}/edit`}
            className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary"
          >
            <Pencil size={16} /> Edit
          </Link>
          <DeleteReminderButton id={id} title={r.title} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Details">
          <Row label="Category">{r.category}</Row>
          <Row label="Due">{fmt(r.dueDate)} (Pakistan time)</Row>
          <Row label="Status">{st.text}</Row>
          <Row label="Notes">{r.notes ? r.notes : <span className="text-on-surface-variant">No notes</span>}</Row>
          {r.photoUrl && r.photoUrl.startsWith("http") ? (
            <Row label="Photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.photoUrl} alt={r.title} className="max-h-56 rounded-lg border border-outline-variant object-cover" />
            </Row>
          ) : null}
        </Card>

        <Card title="Message that is sent">
          {r.message ? (
            <p className="whitespace-pre-wrap rounded-lg bg-surface-low p-3">{r.message}</p>
          ) : (
            <p className="text-on-surface-variant">No custom message. A short default message is sent.</p>
          )}
        </Card>

        <Card title="Who is notified">
          <div className="flex gap-2">
            {r.useEmail && (
              <span className="flex items-center gap-1 rounded-full bg-secondary-container px-3 py-1 text-xs font-medium text-on-secondary-container">
                <Mail size={13} /> Email
              </span>
            )}
            {r.useSms && (
              <span className="flex items-center gap-1 rounded-full bg-secondary-container px-3 py-1 text-xs font-medium text-on-secondary-container">
                <MessageSquare size={13} /> SMS
              </span>
            )}
          </div>
          <ul className="divide-y divide-outline-variant">
            {people.map((p, i) => (
              <li key={i} className="py-2">
                <p className="font-medium">Person {i + 1}</p>
                {p.email ? <p className="break-all text-on-surface-variant">{p.email}</p> : null}
                {p.phone ? <p className="text-on-surface-variant">{p.phone}</p> : null}
              </li>
            ))}
            {people.length === 0 && <li className="py-2 text-on-surface-variant">No people added.</li>}
          </ul>
        </Card>

        <Card title="Reminder times">
          <p className="text-on-surface-variant">You asked to be reminded: {rules.length ? rules.join(", ") : "no times set"}.</p>
          <ul className="divide-y divide-outline-variant">
            {jobs.map((j) => {
              const c = jobChip[j.status] ?? jobChip.pending;
              return (
                <li key={String(j._id)} className="flex items-center justify-between gap-3 py-2">
                  <div>
                    <p className="font-medium">{j.label}</p>
                    <p className="font-mono text-xs text-on-surface-variant">{fmt(j.sendAt)}</p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${c.cls}`}>{c.text}</span>
                </li>
              );
            })}
            {jobs.length === 0 && (
              <li className="py-2 text-on-surface-variant">No upcoming reminder times. They have all passed.</li>
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}

export default function ReminderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="mx-auto max-w-5xl">
      <Suspense fallback={<p className="text-sm text-on-surface-variant">Loading...</p>}>
        <Content params={params} />
      </Suspense>
    </div>
  );
}


