import ReminderForm from "@/components/ReminderForm";
import { getT } from "@/lib/i18n/server";

export default async function NewReminderPage() {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">{t("nav.add")}</h1>
        <p className="text-sm text-on-surface-variant">{t("new.subtitle")}</p>
      </div>
      <ReminderForm />
    </div>
  );
}
