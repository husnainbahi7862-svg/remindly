import SettingsForm from "@/components/SettingsForm";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Settings</h1>
        <p className="text-sm text-on-surface-variant">
          Manage your profile, language and notification preferences.
        </p>
      </div>
      <SettingsForm />
    </div>
  );
}
