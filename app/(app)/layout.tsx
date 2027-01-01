import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import { LangToggle } from "@/lib/i18n/client";
import { readSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { titleCase } from "@/lib/format";
import User from "@/models/User";

export const instant = false;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const uid = await readSession();
  if (!uid) redirect("/login");

  await connectDB();
  const user = await User.findById(uid).select("name email verified").lean<{
    name: string;
    email: string;
    verified: boolean;
  }>();
  if (!user || !user.verified) redirect("/login");

  const name = titleCase(user.name);

  return (
    <div className="min-h-screen">
      <Sidebar name={name} email={user.email} />
      <div className="md:ps-60">
        <header className="flex h-14 items-center justify-between border-b border-outline-variant bg-white px-4 md:px-6">
          <MobileNav name={name} email={user.email} />
          <p className="hidden text-sm text-on-surface-variant md:block">Remindly</p>
          <div className="flex items-center gap-3">
            <LangToggle />
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-container text-sm font-semibold text-on-secondary-container">
              {name.charAt(0)}
            </span>
          </div>
        </header>
        <div className="p-4 md:p-6">{children}</div>
      </div>
    </div>
  );
}
