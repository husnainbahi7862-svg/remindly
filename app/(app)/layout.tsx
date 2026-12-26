import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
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
      <div className="md:pl-60">
        <header className="flex h-14 items-center justify-between border-b border-outline-variant bg-white px-6">
          <p className="text-sm text-on-surface-variant">Remindly</p>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-container text-sm font-semibold text-on-secondary-container">
            {name.charAt(0)}
          </span>
        </header>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
