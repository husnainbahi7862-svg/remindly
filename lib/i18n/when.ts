import type { TFn } from "@/lib/i18n";

export function whenTextT(dueDate: string, t: TFn): string {
  const diff = new Date(dueDate).getTime() - Date.now();
  const abs = Math.abs(diff);
  const minutes = Math.round(abs / 60000);
  if (minutes < 1) return t("time.now");
  let x: string;
  if (minutes < 60) {
    x = t("time.min", { n: minutes });
  } else if (minutes < 1440) {
    const h = Math.round(minutes / 60);
    x = h === 1 ? t("time.hour1") : t("time.hours", { n: h });
  } else {
    const d = Math.floor(abs / 86400000);
    x = d === 1 ? t("time.day1") : t("time.days", { n: d });
  }
  return t(diff < 0 ? "time.ago" : "time.in", { x });
}
