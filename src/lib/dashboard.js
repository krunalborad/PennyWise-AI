import { prisma } from "@/lib/prisma";

const monthKey = (d) => `${d.getFullYear()}-${d.getMonth()}`;

export async function getDashboard(userId, month, type) {
  const valid = /^\d{4}-(0[1-9]|1[0-2])$/.test(month || "");
  const now = valid
    ? new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 15)
    : new Date();

  const start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const tx = await prisma.transaction.findMany({
    where: { userId, date: { gte: start, lt: end } },
    orderBy: { date: "desc" },
  });
  const goals = await prisma.goal.findMany({ where: { userId } });

  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: monthKey(d), label: d.toLocaleString("en-US", { month: "short" }), income: 0, expense: 0 });
  }
  for (const t of tx) {
    const m = months.find((x) => x.key === monthKey(t.date));
    if (m) m[t.type === "INCOME" ? "income" : "expense"] += t.amount;
  }
  const cur = months[5], prev = months[4];

  const byCat = {};
  for (const t of tx) {
    if (t.type === "EXPENSE" && monthKey(t.date) === cur.key) byCat[t.category] = (byCat[t.category] || 0) + t.amount;
  }
  const categories = Object.entries(byCat)
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value);

  const balance = months.reduce((s, m) => s + m.income - m.expense, 0);
  const listed = type ? tx.filter((t) => t.type === type) : tx;

  return {
    months: months.map(({ label, income, expense }) => ({ label, income: Math.round(income), expense: Math.round(expense) })),
    cur, prev, categories, balance, goals,
    recent: listed.slice(0, 8).map((t) => ({ ...t, date: t.date.toISOString() })),
  };
}
