"use client";

import { useState } from "react";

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
  onChange,
}: {
  title: string;
  desc: string;
  on: boolean;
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
        onClick={() => onChange(!on)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-secondary" : "bg-outline-variant"}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-5" : "left-0.5"}`}
        />
      </button>
    </div>
  );
}

export default function SettingsForm() {
  const [emailOn, setEmailOn] = useState(true);
  const [smsOn, setSmsOn] = useState(true);
  const [weekly, setWeekly] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSaved(true);
      }}
      className="space-y-6"
    >
      <Card title="Profile" hint="Your personal details.">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary-container font-display text-2xl font-bold text-on-secondary-container">
            M
          </span>
          <button
            type="button"
            className="rounded-lg border border-outline-variant px-3 py-1.5 text-sm transition-colors hover:bg-surface-low"
          >
            Change photo
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Label text="Full name">
            <input className={field} defaultValue="Muhammad" />
          </Label>
          <Label text="Email address">
            <input type="email" className={field} defaultValue="user@remindly.app" />
          </Label>
          <Label text="Phone number">
            <input type="tel" className={field} placeholder="+92..." />
          </Label>
          <Label text="Time zone">
            <select className={field} defaultValue="Asia/Karachi">
              <option>Asia/Karachi</option>
              <option>UTC</option>
            </select>
          </Label>
        </div>
      </Card>

      <Card title="Language and notifications" hint="Choose how Remindly talks to you.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Label text="Interface language">
            <select className={field} defaultValue="English">
              <option>English</option>
              <option>Urdu</option>
            </select>
          </Label>
          <Label text="Default reminder time">
            <select className={field} defaultValue="1 day before">
              <option>1 hour before</option>
              <option>12 hours before</option>
              <option>1 day before</option>
              <option>7 days before</option>
            </select>
          </Label>
        </div>
        <div className="space-y-4 border-t border-outline-variant pt-4">
          <Toggle title="Email notifications" desc="Receive reminders by email." on={emailOn} onChange={setEmailOn} />
          <Toggle title="SMS notifications" desc="Receive reminders by SMS." on={smsOn} onChange={setSmsOn} />
          <Toggle title="Weekly summary email" desc="One email a week with what is about to expire." on={weekly} onChange={setWeekly} />
        </div>
      </Card>

      <Card title="Change password" hint="Use at least 8 characters.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Label text="Current password">
            <input type="password" className={field} />
          </Label>
          <Label text="New password">
            <input type="password" className={field} />
          </Label>
          <Label text="Confirm password">
            <input type="password" className={field} />
          </Label>
        </div>
      </Card>

      {saved && (
        <p className="rounded-lg bg-success-container px-4 py-3 text-sm text-success">
          Form theek hai. Abhi data save nahi hota, database lagne ke baad hoga.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          className="rounded-lg bg-secondary px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-primary"
        >
          Save Changes
        </button>
      </div>
    </form>
  );
}
