"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const field =
  "w-full rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm outline-none transition-shadow focus:border-secondary focus:ring-2 focus:ring-secondary-container";

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-outline-variant bg-white">
      <div className="border-b border-outline-variant px-4 py-3">
        <h2 className="font-display font-semibold">{title}</h2>
        {hint && <p className="text-xs text-on-surface-variant">{hint}</p>}
      </div>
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

function Toggle({
  title,
  desc,
  on,
  disabled,
  onChange,
}: {
  title: string;
  desc: string;
  on: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="text-sm">
        <p className="font-medium">{title}</p>
        <p className="text-xs text-on-surface-variant">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        disabled={disabled}
        onClick={() => onChange(!on)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60 ${on ? "bg-secondary" : "bg-outline-variant"}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "start-5" : "start-0.5"}`}
        />
      </button>
    </div>
  );
}

type Msg = { ok: boolean; text: string } | null;

function Note({ msg }: { msg: Msg }) {
  if (!msg) return null;
  return (
    <p
      className={`rounded-lg px-4 py-3 text-sm ${
        msg.ok ? "bg-success-container text-success" : "bg-error-container text-error"
      }`}
    >
      {msg.text}
    </p>
  );
}

export default function SettingsForm({
  firstName,
  lastName,
  email,
  phone,
  weekly,
}: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  weekly: boolean;
}) {
  const router = useRouter();
  const [first, setFirst] = useState(firstName);
  const [last, setLast] = useState(lastName);
  const [phoneNo, setPhoneNo] = useState(phone);
  const [weeklyOn, setWeeklyOn] = useState(weekly);
  const [profileMsg, setProfileMsg] = useState<Msg>(null);
  const [prefMsg, setPrefMsg] = useState<Msg>(null);
  const [pwMsg, setPwMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "profile", firstName: first, lastName: last, phone: phoneNo }),
      });
      const out = await res.json();
      if (res.ok) {
        const parts = String(out.name).split(" ");
        setFirst(parts[0] ?? "");
        setLast(parts.slice(1).join(" "));
        setProfileMsg({ ok: true, text: "Profile saved." });
        router.refresh();
      } else {
        setProfileMsg({ ok: false, text: out.message || "Something went wrong." });
      }
    } catch {
      setProfileMsg({ ok: false, text: "Could not reach the server." });
    }
    setBusy(false);
  }

  async function toggleWeekly(next: boolean) {
    const before = weeklyOn;
    setWeeklyOn(next);
    setPrefMsg(null);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "prefs", weeklySummary: next }),
      });
      if (res.ok) {
        setPrefMsg({ ok: true, text: next ? "Weekly summary is on." : "Weekly summary is off." });
      } else {
        setWeeklyOn(before);
        setPrefMsg({ ok: false, text: "Could not save. Please try again." });
      }
    } catch {
      setWeeklyOn(before);
      setPrefMsg({ ok: false, text: "Could not reach the server." });
    }
  }

  async function savePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setPwMsg(null);
    if (fd.get("next") !== fd.get("confirm")) {
      setPwMsg({ ok: false, text: "New password and confirm password do not match." });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "password", currentPassword: fd.get("current"), newPassword: fd.get("next") }),
      });
      const out = await res.json();
      if (res.ok) {
        setPwMsg({ ok: true, text: "Password changed." });
        form.reset();
      } else {
        setPwMsg({ ok: false, text: out.message || "Something went wrong." });
      }
    } catch {
      setPwMsg({ ok: false, text: "Could not reach the server." });
    }
    setBusy(false);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={saveProfile} className="space-y-6">
        <Card title="Profile" hint="Your personal details.">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary-container font-display text-2xl font-bold text-on-secondary-container">
              {first.charAt(0).toUpperCase() || "?"}
            </span>
            <p className="text-sm text-on-surface-variant">Your photo is your first letter for now.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Label text="First name">
              <input required className={field} value={first} onChange={(e) => setFirst(e.target.value)} />
            </Label>
            <Label text="Last name">
              <input required className={field} value={last} onChange={(e) => setLast(e.target.value)} />
            </Label>
            <Label text="Email address">
              <input readOnly className={`${field} bg-surface-low text-on-surface-variant`} value={email} />
            </Label>
            <Label text="Phone number">
              <input type="tel" className={field} placeholder="+92..." value={phoneNo} onChange={(e) => setPhoneNo(e.target.value)} />
            </Label>
            <Label text="Time zone">
              <input
                readOnly
                className={`${field} bg-surface-low text-on-surface-variant`}
                value="Pakistan Standard Time (PKT, UTC+5)"
              />
            </Label>
            <Label text="Interface language">
              <select className={field} defaultValue="English">
                <option value="English">English</option>
                <option value="Urdu" disabled>
                  Urdu (coming soon)
                </option>
              </select>
            </Label>
          </div>
        </Card>
        <Note msg={profileMsg} />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-secondary px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-primary disabled:opacity-60"
          >
            Save Changes
          </button>
        </div>
      </form>

      <Card title="Notifications" hint="Choose Email or SMS for each reminder when you add it.">
        <Toggle
          title="Weekly report (PDF by email)"
          desc="A PDF report every week: what was sent, what is coming and the full details of each reminder."
          on={weeklyOn}
          onChange={toggleWeekly}
        />
        <Note msg={prefMsg} />
      </Card>

      <form onSubmit={savePassword} className="space-y-4">
        <Card title="Change password" hint="Use at least 8 characters.">
          <div className="grid gap-4 sm:grid-cols-3">
            <Label text="Current password">
              <input required name="current" type="password" className={field} />
            </Label>
            <Label text="New password">
              <input required name="next" type="password" className={field} />
            </Label>
            <Label text="Confirm password">
              <input required name="confirm" type="password" className={field} />
            </Label>
          </div>
        </Card>
        <Note msg={pwMsg} />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-secondary disabled:opacity-60"
          >
            Update password
          </button>
        </div>
      </form>
    </div>
  );
}



