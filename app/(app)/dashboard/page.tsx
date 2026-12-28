import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { AlertTriangle, Bell, Clock3, ShieldCheck, Plus, ChevronRight } from "lucide-react";
import { getStatus, getUserReminders, whenText, type ReminderItem } from "@/lib/reminders";
import { readSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { titleCase } from "@/lib/format";
import User from "@/models/User";

const statusStyle = {
  expired: { label: "Date passed", chip: "bg-error-container text-error", bar: "bg-error" },
  soon: { label: "Coming soon", chip: "bg-warning-container text-warning", bar: "bg-amber-500" },
  safe: { label: "Still safe", chip: "bg-success-container text-success", bar: "bg-success" },
};

function ReminderList({ title, items, empty }: { title: string; items: ReminderItem[]; empty: string }) {
  return (
    <section className="overflow-hidden rounded-xl border border-outline-variant bg-white">
      <h2 className="border-b border-outline-variant px-4 py-3 font-display font-semibold">{title}</h2>
      <ul className="divide-y divide-outline-variant">
        {items.map((r) => {
          const s = statusStyle[getStatus(r.dueDate)];
          return (
            <li key={r.id}>
              <Link
                href={`/reminders/${r.id}`}
                className="group flex items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-surface-low"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium group-hover:text-secondary">{r.title}</p>
                  <p className="truncate text-xs text-on-surface-variant">
                    {r.category} - {r.channels.join(" + ") || "No channel"} - {r.recipients} people
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <div className="text-right">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.chip}`}>{s.label}</span>
                    <p className="mt-1 font-mono text-xs text-on-surface-variant">{whenText(r.dueDate)}</p>
                  </div>
                  <ChevronRight size={16} className="text-outline transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            </li>
          );
        })}
        {items.length === 0 && <li className="px-4 py-8 text-center text-sm text-on-surface-variant">{empty}</li>}
      </ul>
    </section>
  );
}

async function DashboardContent() {
  await connection();
  const uid = await readSession();
  const all = uid ? await getUserReminders(uid) : [];

  let first = "there";
  if (uid) {
    await connectDB();
    const u = await User.findById(uid).select("name").lean<{ name: string }>();
    if (u?.name) first = titleCase(u.name);
  }

  const header = (
    <div>
      <h1 className="font-display text-2xl font-bold">Welcome back, {first}</h1>
      <p className="text-sm text-on-surface-variant">Here is what needs your attention.</p>
    </div>
  );

  if (all.length === 0) {
    return (
      <>
        {header}
        <div className="rounded-xl border border-dashed border-outline-variant bg-white p-10 text-center">
          <p className="font-display text-lg font-semibold">No reminders yet</p>
          <p className="mt-1 text-sm text-on-surface-variant">Add your first reminder and it will show up here.</p>
          <Link
            href="/reminders/new"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary"
          >
            <Plus size={16} /> Add Reminder
          </Link>
        </div>
      </>
    );
  }

  const counts = {
    expired: all.filter((r) => getStatus(r.dueDate) === "expired").length,
    soon: all.filter((r) => getStatus(r.dueDate) === "soon").length,
    safe: all.filter((r) => getStatus(r.dueDate) === "safe").length,
  };
  const upcoming = all
    .filter((r) => getStatus(r.dueDate) !== "expired")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);
  const passed = all
    .filter((r) => getStatus(r.dueDate) === "expired")
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
    .slice(0, 5);
  const max = Math.max(counts.expired, counts.soon, counts.safe, 1);
  const keys = ["expired", "soon", "safe"] as const;

  const stats = [
    { label: "Total reminders", value: all.length, icon: Bell, tone: "bg-secondary-container text-secondary", href: "/reminders" },
    { label: "Date passed", value: counts.expired, icon: AlertTriangle, tone: "bg-error-container text-error", href: "/reminders?status=expired" },
    { label: "Coming soon", value: counts.soon, icon: Clock3, tone: "bg-warning-container text-warning", href: "/reminders?status=soon" },
    { label: "Still safe", value: counts.safe, icon: ShieldCheck, tone: "bg-success-container text-success", href: "/reminders?status=safe" },
  ];

  return (
    <>
      {header}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone, href }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-xl border border-outline-variant bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-secondary hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-on-surface-variant">{label}</p>
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}>
                <Icon size={16} />
              </span>
            </div>
            <div className="mt-2 flex items-end justify-between">
              <p className="font-display text-3xl font-bold">{value}</p>
              <ChevronRight size={16} className="mb-1 text-outline transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <ReminderList title="Upcoming reminders" items={upcoming} empty="Nothing coming up." />
          <ReminderList title="Date passed" items={passed} empty="Nothing has passed." />
        </div>

        <section className="h-fit rounded-xl border border-outline-variant bg-white p-4">
          <h2 className="mb-4 font-display font-semibold">Items by status</h2>
          <div className="flex h-40 items-end justify-around gap-4">
            {keys.map((k) => (
              <div key={k} className="flex flex-1 flex-col items-center gap-2">
                <span className="font-mono text-sm">{counts[k]}</span>
                <div
                  className={`w-full rounded-t-md ${statusStyle[k].bar}`}
                  style={{ height: `${Math.round((counts[k] / max) * 110) + 4}px` }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-around text-xs text-on-surface-variant">
            {keys.map((k) => (
              <span key={k}>{statusStyle[k].label}</span>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Suspense fallback={<p className="text-sm text-on-surface-variant">Loading...</p>}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
