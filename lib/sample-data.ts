export type Category = "Document" | "Medicine" | "Stock" | "Bill" | "Event";

export type Reminder = {
  id: number;
  title: string;
  category: Category;
  dueDate: string;
  channels: ("Email" | "SMS")[];
  recipients: number;
};

export function getReminders(): Reminder[] {
  const inDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString();
  return [
    { id: 1, title: "Electricity bill", category: "Bill", dueDate: inDays(-2), channels: ["Email", "SMS"], recipients: 2 },
    { id: 2, title: "Cough syrup", category: "Medicine", dueDate: inDays(-10), channels: ["Email"], recipients: 1 },
    { id: 3, title: "School fee", category: "Bill", dueDate: inDays(3), channels: ["Email", "SMS"], recipients: 2 },
    { id: 4, title: "Paracetamol (shop stock)", category: "Stock", dueDate: inDays(5), channels: ["Email", "SMS"], recipients: 3 },
    { id: 5, title: "Passport renewal", category: "Document", dueDate: inDays(20), channels: ["Email"], recipients: 1 },
    { id: 6, title: "Trip to Murree", category: "Event", dueDate: inDays(9), channels: ["Email", "SMS"], recipients: 2 },
    { id: 7, title: "Car insurance", category: "Document", dueDate: inDays(120), channels: ["Email"], recipients: 1 },
    { id: 8, title: "Bread batch 14", category: "Stock", dueDate: inDays(45), channels: ["Email"], recipients: 2 },
    { id: 9, title: "CNIC renewal", category: "Document", dueDate: inDays(700), channels: ["Email"], recipients: 1 },
  ];
}

export function daysLeft(dueDate: string) {
  return Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86400000);
}

export type Status = "expired" | "soon" | "safe";

export function getStatus(dueDate: string): Status {
  const d = daysLeft(dueDate);
  if (d < 0) return "expired";
  if (d <= 30) return "soon";
  return "safe";
}
