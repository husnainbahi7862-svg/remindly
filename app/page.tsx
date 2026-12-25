import Link from "next/link";
import {
  ShieldCheck,
  Mail,
  CalendarDays,
  Languages,
  Clock3,
  FileText,
  LayoutDashboard,
  ArrowRight,
} from "lucide-react";

const features = [
  { icon: Clock3, title: "Your own timing", text: "Pick days or hours before, with more than one reminder per item." },
  { icon: Mail, title: "Email and SMS", text: "Notify one person or several, all at once." },
  { icon: FileText, title: "Expiry tracking", text: "Documents, medicines and shop stock in one list." },
  { icon: LayoutDashboard, title: "Simple dashboard", text: "See what has passed, what is coming soon and what is still safe." },
  { icon: CalendarDays, title: "Calendar view", text: "Every important date on one calendar." },
  { icon: Languages, title: "English and Urdu", text: "Use the website in the language you prefer." },
];

const steps = [
  { n: "1", title: "Add an item", text: "Enter a title, a date and a category." },
  { n: "2", title: "Choose when and who", text: "Set the reminder times and the people to notify." },
  { n: "3", title: "Get reminded", text: "Remindly sends the email or SMS on time." },
];

const preview = [
  { title: "School fee", note: "in 3 days", chip: "bg-warning-container text-warning", label: "Coming soon" },
  { title: "Electricity bill", note: "2 days ago", chip: "bg-error-container text-error", label: "Date passed" },
  { title: "Car insurance", note: "in 120 days", chip: "bg-success-container text-success", label: "Still safe" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-10 border-b border-outline-variant bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-white">
              <ShieldCheck size={18} />
            </span>
            <span className="font-display text-lg font-bold">Remindly</span>
          </Link>
          <nav className="hidden gap-6 text-sm text-on-surface-variant md:flex">
            <a href="#features" className="transition-colors hover:text-on-surface">Features</a>
            <a href="#how" className="transition-colors hover:text-on-surface">How it works</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium transition-colors hover:text-secondary">
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-secondary"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="rounded-full bg-secondary-container px-3 py-1 text-xs font-medium text-on-secondary-container">
            Smart Reminder and Expiry Alert Platform
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-tight lg:text-5xl">
            Never miss an important date again.
          </h1>
          <p className="mt-4 max-w-lg text-on-surface-variant">
            Track documents, medicines and shop stock, and get reminded by email and SMS at the time you choose.
            One reminder can reach several people.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="flex items-center gap-2 rounded-lg bg-secondary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-primary"
            >
              Create free account <ArrowRight size={16} />
            </Link>
            <Link
              href="/dashboard"
              className="rounded-lg border border-outline-variant bg-white px-5 py-3 text-sm font-medium transition-colors hover:bg-surface-low"
            >
              View dashboard
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-outline-variant bg-white p-5 shadow-sm">
          <p className="mb-3 font-display font-semibold">Upcoming reminders</p>
          <ul className="divide-y divide-outline-variant">
            {preview.map((p) => (
              <li key={p.title} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium">{p.title}</p>
                  <p className="font-mono text-xs text-on-surface-variant">{p.note}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${p.chip}`}>{p.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="features" className="border-y border-outline-variant bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-3xl font-bold">Everything you need to stay on time</h2>
          <p className="mt-2 text-on-surface-variant">Simple tools, built for people and small shops.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-xl border border-outline-variant bg-surface p-5 transition-colors hover:border-secondary"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary-container text-secondary">
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 font-display font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-on-surface-variant">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="font-display text-3xl font-bold">How it works</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-xl border border-outline-variant bg-white p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-display font-bold text-white">
                {s.n}
              </span>
              <h3 className="mt-4 font-display font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-on-surface-variant">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="rounded-2xl bg-primary px-8 py-12 text-center text-white">
          <h2 className="font-display text-3xl font-bold">Ready to stop forgetting dates?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-on-primary-container">
            Create your account and add your first reminder in a minute.
          </p>
          <Link
            href="/register"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-secondary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white hover:text-primary"
          >
            Create free account <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-outline-variant bg-white py-6 text-center text-xs text-on-surface-variant">
        Remindly: A Smart Reminder and Expiry Alert Platform
      </footer>
    </div>
  );
}
