import Link from "next/link";
import { ShieldCheck, Mail, CalendarDays, Languages } from "lucide-react";

const points = [
  { icon: Mail, text: "Email and SMS reminders" },
  { icon: CalendarDays, text: "One calendar for every date" },
  { icon: Languages, text: "English and Urdu interface" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-primary p-10 text-on-primary-container lg:flex">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-white">
            <ShieldCheck size={20} />
          </span>
          <span className="font-display text-xl font-bold text-white">Remindly</span>
        </Link>
        <div className="space-y-6">
          <h1 className="font-display text-4xl font-bold leading-tight text-white">
            Never miss an important date again.
          </h1>
          <p className="max-w-md text-sm">
            Track documents, medicines and shop stock, and get reminded by email and SMS at the time you choose.
          </p>
          <ul className="space-y-3 text-sm">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-container text-white">
                  <Icon size={16} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs">Remindly: A Smart Reminder and Expiry Alert Platform</p>
      </aside>
      <main className="flex items-center justify-center bg-surface p-6">{children}</main>
    </div>
  );
}
