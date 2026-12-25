import HistoryView from "@/components/HistoryView";

export default function HistoryPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Reminder History</h1>
        <p className="text-sm text-on-surface-variant">
          A record of every reminder that was sent or failed.
        </p>
      </div>
      <HistoryView />
    </div>
  );
}
