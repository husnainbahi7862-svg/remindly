import Link from "next/link";
import {
  ShieldCheck,
  Mail,
  MessageSquare,
  CalendarDays,
  Languages,
  Clock3,
  FileText,
  LayoutDashboard,
  ArrowRight,
  Home,
  Pill,
  Store,
  Check,
} from "lucide-react";

const features = [
  { icon: Clock3, title: "Your own timing", text: "Pick days or hours before, with more than one reminder per item." },
  { icon: Mail, title: "Email and SMS", text: "Notify one person or several, all at once." },
  { icon: FileText, title: "Expiry tracking", text: "Documents, medicines and shop stock in one list." },
  { icon: LayoutDashboard, title: "Simple dashboard", text: "See what has passed, what is coming soon and what is still safe." },
  { icon: CalendarDays, title: "Calendar view", text: "Every important date on one calendar." },
  { icon: Languages, title: "English and Urdu", text: "Use the website in the language you prefer." },
];

const useCases = [
  {
    icon: Home,
    title: "At home",
    text: "Never forget a CNIC, passport or license renewal, a bill or a school fee.",
    items: ["CNIC renewal", "Electricity bill", "School fee"],
  },
  {
    icon: Pill,
    title: "Medical stores",
    text: "Keep every medicine and batch in one list and get warned before it expires.",
    items: ["Paracetamol batch 12", "Cough syrup", "Insulin stock"],
  },
  {
    icon: Store,
    title: "Bakeries and shops",
    text: "Track the dates on your stock so nothing is thrown away unsold.",
    items: ["Bread batch 14", "Cream stock", "Packaged cakes"],
  },
];

const steps = [
  { n: "1", title: "Add an item", text: "Enter a title, a date and a category." },
  { n: "2", title: "Choose when and who", text: "Set the reminder times and the people to notify." },
  { n: "3", title: "Get reminded", text: "Remindly sends the email or SMS on time." },
];

const faqs = [
  { q: "Can one reminder reach more than one person?", a: "Yes. Choose how many people to notify, enter their emails and phone numbers, and everyone gets the reminder." },
  { q: "Can I choose when I am reminded?", a: "Yes. You can set one or more times, for example 7 days, 1 day and 12 hours before." },
  { q: "What can I track?", a: "Documents, medicines, shop stock, bills, fees and any event with a date." },
  { q: "Do I need to install an app?", a: "No. Remindly is a website and works in the browser on your phone or computer." },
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
            <a href="#who" className="transition-colors hover:text-on-surface">Who it is for</a>
            <a href="#how" className="transition-colors hover:text-on-surface">How it works</a>
            <a href="#faq" className="transition-colors hover:text-on-surface">FAQ</a>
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

      <section className="bg-linear-to-b from-secondary-container/50 to-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div className="fade-up">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-secondary shadow-sm">
              Smart Reminder and Expiry Alert Platform
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight lg:text-5xl">
              Never miss an important date again.
            </h1>
            <p className="mt-4 max-w-lg text-on-surface-variant">
              Track documents, medicines and shop stock, and get reminded by email and SMS at the time you
              choose. One reminder can reach several people.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="flex items-center gap-2 rounded-lg bg-secondary px-5 py-3 text-sm font-medium text-white shadow-md shadow-secondary/30 transition-all hover:-translate-y-0.5 hover:bg-primary"
              >
                Create free account <ArrowRight size={16} className="rtl:rotate-180" />
              </Link>
              <a
                href="#how"
                className="rounded-lg border border-outline-variant bg-white px-5 py-3 text-sm font-medium transition-colors hover:bg-surface-low"
              >
                See how it works
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-on-surface-variant">
              {["Email and SMS", "Your own timing", "English and Urdu"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check size={16} className="text-success" /> {t}
                </li>
              ))}
            </ul>
          </div>

          <div
            className="fade-up rounded-2xl border border-outline-variant bg-white shadow-xl shadow-secondary/10"
            style={{ animationDelay: "150ms" }}
          >
            <div className="flex items-center gap-1.5 border-b border-outline-variant px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-error/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-success/60" />
              <span className="ms-3 text-xs text-on-surface-variant">Dashboard</span>
            </div>
            <div className="grid grid-cols-3 gap-3 p-4">
              {[
                ["Date passed", "2", "bg-error-container text-error"],
                ["Coming soon", "4", "bg-warning-container text-warning"],
                ["Still safe", "3", "bg-success-container text-success"],
              ].map(([label, n, tone]) => (
                <div key={label} className={`rounded-xl p-3 ${tone}`}>
                  <p className="text-xs">{label}</p>
                  <p className="font-display text-2xl font-bold">{n}</p>
                </div>
              ))}
            </div>
            <ul className="divide-y divide-outline-variant px-4 pb-2">
              {[
                ["School fee", "in 3 days", "Coming soon", "bg-warning-container text-warning"],
                ["Electricity bill", "2 days ago", "Date passed", "bg-error-container text-error"],
                ["Car insurance", "in 120 days", "Still safe", "bg-success-container text-success"],
              ].map(([title, note, label, chip]) => (
                <li key={title} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium">{title}</p>
                    <p className="font-mono text-xs text-on-surface-variant">{note}</p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${chip}`}>{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="who" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="font-display text-3xl font-bold">Made for homes and small shops</h2>
        <p className="mt-2 text-on-surface-variant">One place for every date that matters.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {useCases.map(({ icon: Icon, title, text, items }, i) => (
            <div
              key={title}
              className="fade-up rounded-xl border border-outline-variant bg-white p-5 transition-all hover:-translate-y-1 hover:shadow-md"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary-container text-secondary">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 font-display font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-on-surface-variant">{text}</p>
              <ul className="mt-4 space-y-1.5 text-sm">
                {items.map((it) => (
                  <li key={it} className="flex items-center gap-2">
                    <Check size={14} className="text-success" /> {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="border-y border-outline-variant bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-3xl font-bold">Everything you need to stay on time</h2>
          <p className="mt-2 text-on-surface-variant">Simple tools that do one job well.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }, i) => (
              <div
                key={title}
                className="fade-up rounded-xl border border-outline-variant bg-surface p-5 transition-all hover:-translate-y-1 hover:border-secondary"
                style={{ animationDelay: `${i * 80}ms` }}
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
          {steps.map((s, i) => (
            <div
              key={s.n}
              className="fade-up rounded-xl border border-outline-variant bg-white p-5"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-display font-bold text-white">
                {s.n}
              </span>
              <h3 className="mt-4 font-display font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-on-surface-variant">{s.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid items-center gap-6 rounded-2xl border border-outline-variant bg-white p-6 lg:grid-cols-2">
          <div>
            <h3 className="font-display text-xl font-semibold">Remind me when I want</h3>
            <p className="mt-1 text-sm text-on-surface-variant">
              Add as many reminder times as you like for the same item.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {["7 days before", "1 day before", "12 hours before"].map((t) => (
                <span key={t} className="rounded-full bg-secondary-container px-3 py-1 text-sm font-medium text-on-secondary-container">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <div className="rounded-xl border border-outline-variant bg-surface p-4 text-sm">
              <p className="flex items-center gap-2 font-medium"><Mail size={16} className="text-secondary" /> Email</p>
              <p className="mt-1 text-on-surface-variant">Reminder: School fee is due in 1 day.</p>
            </div>
            <div className="rounded-xl border border-outline-variant bg-surface p-4 text-sm">
              <p className="flex items-center gap-2 font-medium"><MessageSquare size={16} className="text-secondary" /> SMS</p>
              <p className="mt-1 text-on-surface-variant">Remindly: School fee is due tomorrow.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="border-t border-outline-variant bg-white py-16">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="font-display text-3xl font-bold">Questions people ask</h2>
          <div className="mt-8 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-xl border border-outline-variant bg-surface px-5 py-4">
                <summary className="cursor-pointer list-none font-medium transition-colors group-open:text-secondary">
                  {f.q}
                </summary>
                <p className="mt-2 text-sm text-on-surface-variant">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-2xl bg-primary px-8 py-12 text-center text-white">
          <h2 className="font-display text-3xl font-bold">Ready to stop forgetting dates?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-on-primary-container">
            Create your account and add your first reminder in a minute.
          </p>
          <Link
            href="/register"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-secondary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white hover:text-primary"
          >
            Create free account <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-outline-variant bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 md:grid-cols-3">
          <div>
            <p className="flex items-center gap-2 font-display font-bold">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary text-white">
                <ShieldCheck size={16} />
              </span>
              Remindly
            </p>
            <p className="mt-2 text-sm text-on-surface-variant">
              A Smart Reminder and Expiry Alert Platform.
            </p>
          </div>
          <div className="text-sm">
            <p className="font-display font-semibold">Explore</p>
            <ul className="mt-2 space-y-1 text-on-surface-variant">
              <li><a href="#features" className="hover:text-secondary">Features</a></li>
              <li><a href="#who" className="hover:text-secondary">Who it is for</a></li>
              <li><a href="#how" className="hover:text-secondary">How it works</a></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="font-display font-semibold">Account</p>
            <ul className="mt-2 space-y-1 text-on-surface-variant">
              <li><Link href="/login" className="hover:text-secondary">Log in</Link></li>
              <li><Link href="/register" className="hover:text-secondary">Create account</Link></li>
            </ul>
          </div>
        </div>
        <p className="border-t border-outline-variant py-4 text-center text-xs text-on-surface-variant">
          Final Year Project, Government College University Faisalabad
        </p>
      </footer>
    </div>
  );
}

