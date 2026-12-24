type Item = { id: number; title: string; category: string; daysLeft: number };

const items: Item[] = [
  { id: 1, title: "Electricity bill", category: "Bill", daysLeft: -2 },
  { id: 2, title: "Cough syrup", category: "Medicine", daysLeft: -10 },
  { id: 3, title: "School fee", category: "Fee", daysLeft: 3 },
  { id: 4, title: "Paracetamol", category: "Medicine", daysLeft: 5 },
  { id: 5, title: "Passport", category: "Document", daysLeft: 20 },
  { id: 6, title: "Car insurance", category: "Document", daysLeft: 120 },
  { id: 7, title: "CNIC", category: "Document", daysLeft: 700 },
];

function daysText(d: number) {
  if (d < 0) return `${Math.abs(d)} days ago`;
  return `in ${d} days`;
}

export default function DashboardPage() {
  const expired = items.filter((i) => i.daysLeft < 0);
  const soon = items.filter((i) => i.daysLeft >= 0 && i.daysLeft <= 30);
  const safe = items.filter((i) => i.daysLeft > 30);

  const columns = [
    { title: "Date passed", color: "bg-red-500", list: expired },
    { title: "Coming soon", color: "bg-amber-500", list: soon },
    { title: "Still safe", color: "bg-green-600", list: safe },
  ];

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {columns.map((col) => (
          <section
            key={col.title}
            className="rounded-xl border bg-white text-gray-900 shadow-sm"
          >
            <h2
              className={`${col.color} rounded-t-xl px-4 py-2 font-semibold text-white`}
            >
              {col.title} ({col.list.length})
            </h2>
            <ul className="space-y-2 p-4">
              {col.list.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 text-sm">
                  <span>{item.title}</span>
                  <span className="text-gray-500">{daysText(item.daysLeft)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}