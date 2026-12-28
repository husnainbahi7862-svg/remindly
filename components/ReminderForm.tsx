"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, MessageSquare, Plus, X, ImagePlus } from "lucide-react";

type Rule = { value: number; unit: "days" | "hours" | "minutes" };
type Person = { email: string; phone: string };

export type FormInitial = {
  id: string;
  title: string;
  notes: string;
  date: string;
  time: string;
  category: string;
  message: string;
  rules: Rule[];
  people: Person[];
  useEmail: boolean;
  useSms: boolean;
  photoUrl: string;
};

const categories = ["Document", "Medicine", "Stock", "Bill", "Event"];
const field =
  "w-full rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm outline-none transition-shadow focus:border-secondary focus:ring-2 focus:ring-secondary-container";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-outline-variant bg-white">
      <h2 className="border-b border-outline-variant px-4 py-3 font-display font-semibold">{title}</h2>
      <div className="space-y-4 p-4">{children}</div>
    </section>
  );
}

function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium">{text}</span>
      {children}
    </label>
  );
}

export default function ReminderForm({ initial }: { initial?: FormInitial }) {
  const router = useRouter();
  const editing = Boolean(initial);
  const startPeople = initial && initial.people.length > 0 ? initial.people : [{ email: "", phone: "" }];
  const isCustom = Boolean(initial && !categories.includes(initial.category));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rules, setRules] = useState<Rule[]>(
    initial && initial.rules.length > 0 ? initial.rules : [{ value: 1, unit: "days" }]
  );
  const [count, setCount] = useState(Math.min(startPeople.length, 5));
  const [people, setPeople] = useState<Person[]>(startPeople.slice(0, 5));
  const [useEmail, setUseEmail] = useState(initial ? initial.useEmail : true);
  const [useSms, setUseSms] = useState(initial ? initial.useSms : false);
  const [photo, setPhoto] = useState(initial?.photoUrl ?? "");
  const [category, setCategory] = useState(isCustom ? "Other" : initial?.category ?? "Document");
  const [custom, setCustom] = useState(isCustom ? initial?.category ?? "" : "");
  const [message, setMessage] = useState(initial?.message ?? "");

  function changeCount(n: number) {
    setCount(n);
    setPeople((prev) => Array.from({ length: n }, (_, i) => prev[i] ?? { email: "", phone: "" }));
  }

  function setPerson(i: number, key: keyof Person, val: string) {
    setPeople((prev) => prev.map((p, idx) => (idx === i ? { ...p, [key]: val } : p)));
  }

  function setRule(i: number, patch: Partial<Rule>) {
    setRules((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const finalCategory = category === "Other" ? custom.trim() : category;

    if (!finalCategory) {
      setError("Please type your category name.");
      return;
    }
    if (!useEmail && !useSms) {
      setError("Please choose Email, SMS or both.");
      return;
    }
    if (useEmail && !people.some((p) => p.email.trim())) {
      setError("Please enter at least one email address.");
      return;
    }
    if (useSms && !people.some((p) => p.phone.trim())) {
      setError("Please enter at least one phone number.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await fetch(editing ? `/api/reminders/${initial!.id}` : "/api/reminders", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: fd.get("title"),
          notes: fd.get("notes"),
          date: fd.get("date"),
          time: fd.get("time"),
          category: finalCategory,
          message,
          rules,
          people,
          useEmail,
          useSms,
          photoUrl: photo,
        }),
      });
      const out = await res.json();
      if (!res.ok) {
        setError(out.message || "Something went wrong.");
        setLoading(false);
        return;
      }
      router.push(editing ? `/reminders/${initial!.id}` : "/reminders");
      router.refresh();
    } catch {
      setError("Could not reach the server.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Card title="1. Reminder details">
        <Label text="Title">
          <input required name="title" defaultValue={initial?.title} className={field} placeholder="e.g. Electricity bill" />
        </Label>
        <Label text="Notes (optional, only for you)">
          <textarea rows={2} name="notes" defaultValue={initial?.notes} className={field} placeholder="Any extra detail for yourself" />
        </Label>
      </Card>

      <Card title="2. Date and category">
        <div className="grid gap-4 sm:grid-cols-3">
          <Label text="Date">
            <input required name="date" type="date" defaultValue={initial?.date} className={field} />
          </Label>
          <Label text="Time">
            <input name="time" type="time" defaultValue={initial?.time ?? "09:00"} className={field} />
          </Label>
          <Label text="Category">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="Other">Other (write your own)</option>
            </select>
          </Label>
        </div>
        {category === "Other" && (
          <Label text="Your category name">
            <input
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              maxLength={30}
              placeholder="e.g. Tuition, Warranty, Birthday"
              className={`${field} max-w-sm`}
            />
          </Label>
        )}
      </Card>

      <Card title="3. When to remind">
        <div className="space-y-3">
          {rules.map((r, i) => (
            <div key={i} className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                value={r.value}
                onChange={(e) => setRule(i, { value: Number(e.target.value) })}
                className={`${field} max-w-24`}
              />
              <select
                value={r.unit}
                onChange={(e) => setRule(i, { unit: e.target.value as Rule["unit"] })}
                className={`${field} max-w-32`}
              >
                <option value="days">days</option>
                <option value="hours">hours</option>
                <option value="minutes">minutes</option>
              </select>
              <span className="text-sm text-on-surface-variant">before</span>
              {rules.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRules((p) => p.filter((_, idx) => idx !== i))}
                  className="text-on-surface-variant transition-colors hover:text-error"
                  aria-label="Remove rule"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setRules((p) => [...p, { value: 1, unit: "days" }])}
          className="flex items-center gap-1 text-sm font-medium text-secondary transition-colors hover:text-primary"
        >
          <Plus size={16} /> Add another reminder time
        </button>
      </Card>

      <Card title="4. Who to notify">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setUseEmail((v) => !v)}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors ${
              useEmail ? "border-secondary bg-secondary-container text-on-secondary-container" : "border-outline-variant"
            }`}
          >
            <Mail size={16} /> Email
          </button>
          <button
            type="button"
            onClick={() => setUseSms((v) => !v)}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors ${
              useSms ? "border-secondary bg-secondary-container text-on-secondary-container" : "border-outline-variant"
            }`}
          >
            <MessageSquare size={16} /> SMS
          </button>
        </div>
        <Label text="How many people?">
          <select value={count} onChange={(e) => changeCount(Number(e.target.value))} className={`${field} max-w-32`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </Label>
        <div className="space-y-3">
          {people.map((p, i) => (
            <div key={i} className="grid gap-3 sm:grid-cols-2">
              {useEmail && (
                <input
                  type="email"
                  value={p.email}
                  onChange={(e) => setPerson(i, "email", e.target.value)}
                  placeholder={`Person ${i + 1} email`}
                  className={field}
                />
              )}
              {useSms && (
                <input
                  type="tel"
                  value={p.phone}
                  onChange={(e) => setPerson(i, "phone", e.target.value)}
                  placeholder={`Person ${i + 1} phone (+92...)`}
                  className={field}
                />
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card title="5. Message to send">
        <Label text="Write what everyone should read (optional)">
          <textarea
            rows={4}
            maxLength={500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={field}
            placeholder="e.g. Please pay the school fee today before 5 pm."
          />
        </Label>
        <p className="flex justify-between gap-4 text-xs text-on-surface-variant">
          <span>Everyone you chose above receives this text. If you leave it empty, a short default message is sent.</span>
          <span className="font-mono">{message.length}/500</span>
        </p>
      </Card>

      <Card title="6. Photo (optional)">
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-outline-variant p-8 text-center text-sm text-on-surface-variant transition-colors hover:border-secondary">
          <ImagePlus size={24} />
          <span>{photo || "Click to choose a photo"}</span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setPhoto(e.target.files?.[0]?.name ?? photo)} />
        </label>
      </Card>

      {editing && (
        <p className="text-xs text-on-surface-variant">
          When you save, the upcoming reminder times are set again. Reminders that were already sent stay in History.
        </p>
      )}

      {error && <p className="rounded-lg bg-error-container px-4 py-3 text-sm text-error">{error}</p>}

      <div className="flex justify-end gap-3">
        <Link
          href={editing ? `/reminders/${initial!.id}` : "/reminders"}
          className="rounded-lg border border-outline-variant px-4 py-2 text-sm transition-colors hover:bg-surface-low"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-secondary px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-primary disabled:opacity-60"
        >
          {loading ? "Saving..." : editing ? "Save Changes" : "Save Reminder"}
        </button>
      </div>
    </form>
  );
}
