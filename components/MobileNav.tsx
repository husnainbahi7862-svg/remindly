"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  Bell,
  PlusCircle,
  History,
  CalendarDays,
  Settings,
  LogOut,
  ShieldCheck,
} from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/reminders", label: "All Reminders", icon: Bell },
  { href: "/reminders/new", label: "Add Reminder", icon: PlusCircle },
  { href: "/history", label: "Reminder History", icon: History },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function MobileNav({ name, email }: { name: string; email: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setOpen(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="md:hidden">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="rounded-lg p-2 transition-colors hover:bg-surface-low"
        >
          <Menu size={22} />
        </button>
        <span className="font-display font-bold">Remindly</span>
      </div>

      {open && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-primary text-on-primary-container shadow-xl">
            <div className="flex items-center justify-between px-5 py-5">
              <span className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-white">
                  <ShieldCheck size={18} />
                </span>
                <span className="font-display text-lg font-bold text-white">Remindly</span>
              </span>
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="p-1 hover:text-white">
                <X size={22} />
              </button>
            </div>

            <nav className="flex-1 space-y-1 px-3">
              {links.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
                    pathname === href ? "bg-secondary text-white" : "hover:bg-primary-container"
                  }`}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              ))}
            </nav>

            <div className="border-t border-primary-container p-4">
              <div className="mb-3 flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary-container font-semibold text-on-secondary-container">
                  {name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 text-sm">
                  <p className="truncate font-semibold text-white">{name}</p>
                  <p className="truncate text-xs">{email}</p>
                </div>
              </div>
              <button onClick={logout} className="flex items-center gap-2 text-sm hover:text-white">
                <LogOut size={16} /> Logout
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
