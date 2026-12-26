import { Suspense } from "react";
import { connection } from "next/server";
import { AlertTriangle, Bell, Clock3, ShieldCheck } from "lucide-react";
import { daysLeft, getStatus, getUserReminders } from "@/lib/reminders";
import { readSession } from "@/lib/auth";

const statusStyle = {
  expired: { label: "Date passed", chip: "bg-error-container text-error", bar: "bg-error" },
  soon: { label: "Coming soon", chip: "bg-warning-container text-warning", bar: "bg-amber-500" },
  safe: { label: "Still safe", chip: "bg-success-container text-success", bar: "bg-success" },
};

function daysText(d: number) {
  if (d < 0) return `${Math.abs(d)} days ago`;
  if (d === 0) return "today";
  return `in ${d} days`;
}

async function DashboardContent() {
  await connection();
  const uid = await readSession();
  const all = uid ? await getUserReminders(uid) : [];
  const counts = {
    expired: all.filter((r) => getStatus(r.dueDate) === "expired").length,
    soon: all.filter((r) => getStatus(r.dueDate) === "soon").length,
    safe: all.filter((r) => getStatus(r.dueDate) === "safe").length,
  };
  const upcoming = all
    .filter((r) => daysLeft(r.dueDate) >= 0)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);
  const max = Math.max(counts.expired, counts.soon, counts.safe, 1);
  const keys = ["expired", "soon", "safe"] as const;

  const stats = [
    { label: "Total reminders", value: all.length, icon: Bell, tone: "bg-secondary-container text-secondary" },
    { label: "Date passed", value: counts.expired, icon: AlertTriangle, tone: "bg-error-container text-error" },
    { label: "Coming soon", value: counts.soon, icon: Clock3, tone: "bg-warning-container text-warning" },
    { label: "Still safe", value: counts.safe, icon: ShieldCheck, tone: "bg-success-container text-success" },
  ];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="rounded-xl border border-outline-variant bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-on-surface-variant">{label}</p>
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}>
                <Icon size={16} />
              </span>
            </div>
            <p className="mt-2 font-display text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-outline-variant bg-white lg:col-span-2">
          <h2 className="border-b border-outline-variant px-4 py-3 font-display font-semibold">
            Upcoming reminders
          </h2>
          <ul className="divide-y divide-outline-variant">
            {upcoming.map((r) => {
              const s = statusStyle[getStatus(r.dueDate)];
              return (
                <li key={r.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium">{r.title}</p>
                    <p className="text-xs text-on-surface-variant">
                      {r.category} - {r.channels.join(" + ")} - {r.recipients} people
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.chip}`}>
                      {s.label}
                    </span>
                    <p className="mt-1 font-mono text-xs text-on-surface-variant">
                      {daysText(daysLeft(r.dueDate))}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-xl border border-outline-variant bg-white p-4">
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
      <div>
        <h1 className="font-display text-2xl font-bold">Welcome back, Muhammad</h1>
        <p className="text-sm text-on-surface-variant">Here is what needs your attention.</p>
      </div>
      <Suspense fallback={<p className="text-sm text-on-surface-variant">Loading...</p>}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
