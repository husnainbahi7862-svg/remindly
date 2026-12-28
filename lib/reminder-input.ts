import type { Rule } from "@/lib/jobs";

const UNITS = ["days", "hours", "minutes"];

export type ReminderInput = {
  title: string;
  notes: string;
  message: string;
  category: string;
  dueDate: Date;
  rules: Rule[];
  people: { email: string; phone: string }[];
  useEmail: boolean;
  useSms: boolean;
  photoUrl: string;
};

export function parseReminderInput(b: Record<string, unknown>): { error: string | null; data: ReminderInput | null } {
  const title = String(b.title ?? "").trim();
  if (!title) return { error: "Please enter a title.", data: null };
  if (!b.date) return { error: "Please choose a date.", data: null };

  const due = new Date(`${b.date}T${b.time || "09:00"}:00+05:00`);
  if (Number.isNaN(due.getTime())) return { error: "The date or time is not valid.", data: null };

  const rules: Rule[] = Array.isArray(b.rules)
    ? (b.rules as { value: number; unit: string }[])
        .map((r) => ({ value: Number(r.value), unit: r.unit as Rule["unit"] }))
        .filter((r) => r.value > 0 && UNITS.includes(r.unit))
    : [];

  const people = Array.isArray(b.people)
    ? (b.people as { email?: string; phone?: string }[])
        .map((p) => ({ email: String(p.email ?? "").trim().toLowerCase(), phone: String(p.phone ?? "").trim() }))
        .filter((p) => p.email || p.phone)
    : [];

  return {
    error: null,
    data: {
      title,
      notes: String(b.notes ?? ""),
      message: String(b.message ?? "").trim().slice(0, 500),
      category: String(b.category ?? "").trim().slice(0, 30) || "Event",
      dueDate: due,
      rules,
      people,
      useEmail: Boolean(b.useEmail),
      useSms: Boolean(b.useSms),
      photoUrl: String(b.photoUrl ?? ""),
    },
  };
}
