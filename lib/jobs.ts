export type Rule = { value: number; unit: "days" | "hours" | "minutes" };

const UNIT_MS = { days: 86400000, hours: 3600000, minutes: 60000 } as const;

export function ruleLabel(r: Rule) {
  const unit = r.value === 1 ? r.unit.slice(0, -1) : r.unit;
  return `${r.value} ${unit} before`;
}

export function jobTimes(due: Date, rules: Rule[], now = new Date()) {
  return rules
    .map((r) => ({ sendAt: new Date(due.getTime() - r.value * UNIT_MS[r.unit]), label: ruleLabel(r) }))
    .filter((j) => j.sendAt.getTime() > now.getTime());
}
