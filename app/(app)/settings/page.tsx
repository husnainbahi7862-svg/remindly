import { Suspense } from "react";
import { connection } from "next/server";
import SettingsForm from "@/components/SettingsForm";
import { readSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { titleCase } from "@/lib/format";
import User from "@/models/User";

async function Content() {
  await connection();
  const uid = await readSession();
  await connectDB();
  const u = uid
    ? await User.findById(uid)
        .select("name email phone weeklySummary")
        .lean<{ name: string; email: string; phone?: string; weeklySummary?: boolean }>()
    : null;
  const [first, ...rest] = titleCase(u?.name ?? "").split(" ");
  return (
    <SettingsForm
      firstName={first ?? ""}
      lastName={rest.join(" ")}
      email={u?.email ?? ""}
      phone={u?.phone ?? ""}
      weekly={u?.weeklySummary !== false}
    />
  );
}

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Settings</h1>
        <p className="text-sm text-on-surface-variant">Manage your profile, language and notification preferences.</p>
      </div>
      <Suspense fallback={<p className="text-sm text-on-surface-variant">Loading...</p>}>
        <Content />
      </Suspense>
    </div>
  );
}
