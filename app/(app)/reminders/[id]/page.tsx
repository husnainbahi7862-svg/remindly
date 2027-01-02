import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil, Mail, MessageSquare } from "lucide-react";
import { readSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getStatus } from "@/lib/reminders";
import { getT } from "@/lib/i18n/server";
import { catLabel, ruleLabelT, ruleText, type Key } from "@/lib/i18n";
import { whenTextT } from "@/lib/i18n/when";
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

const statusCls = {
  expired: "bg-error-container text-error",
  soon: "bg-warning-container text-warning",
  safe: "bg-success-container text-success",
};
const jobCls: Record<string, string> = {
  pending: "bg-secondary-container text-on-secondary-container",
  processing: "bg-warning-container text-warning",
  sent: "bg-success-container text-success",
  failed: "bg-error-container text-error",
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
  const { t } = await getT();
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
  const st = getStatus(iso);
  const people = r.people ?? [];
  const rules = (r.rules ?? []).map((x) => ruleText(x.value, x.unit, t));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link href="/reminders" className="mb-2 inline-flex items-center gap-1 text-sm text-secondary hover:underline">
            <ArrowLeft size={14} className="rtl:rotate-180" /> {t("nav.reminders")}
          </Link>
          <h1 className="break-words font-display text-2xl font-bold">{r.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-on-surface-variant">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusCls[st]}`}>{t(`status.${st}` as Key)}</span>
            <span>{catLabel(t, r.category)}</span>
            <span>-</span>
            <span>{whenTextT(iso, t)}</span>
          </div>
        </div>
        <div className="flex gap-3">
          <Link
            href={`/reminders/${id}/edit`}
            className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary"
          >
            <Pencil size={16} /> {t("common.edit")}
          </Link>
          <DeleteReminderButton id={id} title={r.title} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t("det.details")}>
          <Row label={t("det.category")}>{catLabel(t, r.category)}</Row>
          <Row label={t("det.due")}>{t("det.tz", { date: fmt(r.dueDate) })}</Row>
          <Row label={t("det.status")}>{t(`status.${st}` as Key)}</Row>
          <Row label={t("det.notes")}>
            {r.notes ? r.notes : <span className="text-on-surface-variant">{t("det.noNotes")}</span>}
          </Row>
          {r.photoUrl && r.photoUrl.startsWith("http") ? (
            <Row label={t("det.photo")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.photoUrl} alt={r.title} className="max-h-56 rounded-lg border border-outline-variant object-cover" />
            </Row>
          ) : null}
        </Card>

        <Card title={t("det.messageTitle")}>
          {r.message ? (
            <p className="whitespace-pre-wrap rounded-lg bg-surface-low p-3">{r.message}</p>
          ) : (
            <p className="text-on-surface-variant">{t("det.noMessage")}</p>
          )}
        </Card>

        <Card title={t("det.whoTitle")}>
          <div className="flex gap-2">
            {r.useEmail && (
              <span className="flex items-center gap-1 rounded-full bg-secondary-container px-3 py-1 text-xs font-medium text-on-secondary-container">
                <Mail size={13} /> {t("channel.Email")}
              </span>
            )}
            {r.useSms && (
              <span className="flex items-center gap-1 rounded-full bg-secondary-container px-3 py-1 text-xs font-medium text-on-secondary-container">
                <MessageSquare size={13} /> {t("channel.SMS")}
              </span>
            )}
          </div>
          <ul className="divide-y divide-outline-variant">
            {people.map((p, i) => (
              <li key={i} className="py-2">
                <p className="font-medium">{t("det.person", { n: i + 1 })}</p>
                {p.email ? <p className="break-all text-on-surface-variant">{p.email}</p> : null}
                {p.phone ? <p className="text-on-surface-variant">{p.phone}</p> : null}
              </li>
            ))}
            {people.length === 0 && <li className="py-2 text-on-surface-variant">{t("det.noPeople")}</li>}
          </ul>
        </Card>

        <Card title={t("det.timesTitle")}>
          <p className="text-on-surface-variant">
            {t("det.asked", { list: rules.length ? rules.join("، ") : t("det.noTimesSet") })}
          </p>
          <ul className="divide-y divide-outline-variant">
            {jobs.map((j) => (
              <li key={String(j._id)} className="flex items-center justify-between gap-3 py-2">
                <div>
                  <p className="font-medium">{ruleLabelT(j.label, t)}</p>
                  <p className="font-mono text-xs text-on-surface-variant">{fmt(j.sendAt)}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${jobCls[j.status] ?? jobCls.pending}`}>
                  {t(`job.${j.status in jobCls ? j.status : "pending"}` as Key)}
                </span>
              </li>
            ))}
            {jobs.length === 0 && <li className="py-2 text-on-surface-variant">{t("det.noUpcoming")}</li>}
          </ul>
        </Card>
      </div>
    </div>
  );
}

export default function ReminderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="mx-auto max-w-5xl">
      <Suspense fallback={<p className="text-sm text-on-surface-variant">...</p>}>
        <Content params={params} />
      </Suspense>
    </div>
  );
}
