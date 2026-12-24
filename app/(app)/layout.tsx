import Sidebar from "@/components/Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="md:pl-60">
        <header className="flex h-14 items-center justify-between border-b border-outline-variant bg-white px-6">
          <p className="text-sm text-on-surface-variant">Remindly</p>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-container text-sm font-semibold text-on-secondary-container">
            M
          </span>
        </header>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
