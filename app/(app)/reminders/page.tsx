import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Plus } from "lucide-react";
import { daysLeft, getStatus, getUserReminders } from "@/lib/reminders";
import { readSession } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { whenTextT } from "@/lib/i18n/when";
import RemindersTable, { type Row } from "@/components/RemindersTable";

async function Content({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await connection();
  const { t } = await getT();
  const { status } = await searchParams;
  const initial = status && ["expired", "soon", "safe"].includes(status) ? status : "all";

  const uid = await readSession();
  const list = uid ? await getUserReminders(uid) : [];
  const rows: Row[] = list.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    channels: r.channels,
    recipients: r.recipients,
    dueDate: new Date(r.dueDate).toLocaleString("en-GB", {
      timeZone: "Asia/Karachi",
      dateStyle: "medium",
      timeStyle: "short",
    }),
    days: daysLeft(r.dueDate),
    when: whenTextT(r.dueDate, t),
    status: getStatus(r.dueDate),
  }));
  return <RemindersTable key={initial} rows={rows} initialStatus={initial} />;
}

export default async function RemindersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">{t("nav.reminders")}</h1>
          <p className="text-sm text-on-surface-variant">{t("rem.subtitle")}</p>
        </div>
        <Link
          href="/reminders/new"
          className="flex shrink-0 items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary"
        >
          <Plus size={16} /> <span className="hidden sm:inline">{t("nav.add")}</span>
        </Link>
      </div>
      <Suspense fallback={<p className="text-sm text-on-surface-variant">...</p>}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
