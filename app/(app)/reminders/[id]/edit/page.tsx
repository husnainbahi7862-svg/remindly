import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { readSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import Reminder from "@/models/Reminder";
import ReminderForm, { type FormInitial } from "@/components/ReminderForm";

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

  const due = new Date(r.dueDate);
  const initial: FormInitial = {
    id,
    title: r.title,
    notes: r.notes ?? "",
    date: due.toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" }),
    time: due.toLocaleTimeString("en-GB", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", hour12: false }),
    category: r.category,
    message: r.message ?? "",
    rules: (r.rules ?? []).map((x) => ({ value: x.value, unit: x.unit as "days" | "hours" | "minutes" })),
    people: (r.people ?? []).map((p) => ({ email: p.email ?? "", phone: p.phone ?? "" })),
    useEmail: r.useEmail,
    useSms: r.useSms,
    photoUrl: r.photoUrl ?? "",
  };

  return <ReminderForm initial={initial} />;
}

export default async function EditReminderPage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">{t("edit.title")}</h1>
        <p className="text-sm text-on-surface-variant">{t("edit.subtitle")}</p>
      </div>
      <Suspense fallback={<p className="text-sm text-on-surface-variant">...</p>}>
        <Content params={params} />
      </Suspense>
    </div>
  );
}
