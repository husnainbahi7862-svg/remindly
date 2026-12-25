import ReminderForm from "@/components/ReminderForm";

export default function NewReminderPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Add Reminder</h1>
        <p className="text-sm text-on-surface-variant">
          Set what to remember, when to remind, and who to notify.
        </p>
      </div>
      <ReminderForm />
    </div>
  );
}
