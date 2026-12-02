import { getUserId } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/utils";
import { Card, CardTitle } from "@/components/ui/card";
import { MiniStat } from "@/components/mini-stat";
import { SimpleBar } from "@/components/bar-chart";
import { AddTransaction } from "@/components/add-transaction";

export const dynamic = "force-dynamic";

export default async function Investments() {
  const rows = await prisma.transaction.findMany({
    where: { userId: await getUserId(), category: "Investments", type: "EXPENSE" },
    orderBy: { date: "desc" },
  });

  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ y: d.getFullYear(), m: d.getMonth(), label: d.toLocaleString("en-US", { month: "short" }), value: 0 });
  }
  for (const t of rows) {
    const slot = months.find((x) => x.y === t.date.getFullYear() && x.m === t.date.getMonth());
    if (slot) slot.value += t.amount;
  }
  const total = rows.reduce((s, t) => s + t.amount, 0);
  const sixMonths = months.reduce((s, x) => s + x.value, 0);

  return (
    <main className="mx-auto max-w-7xl space-y-5 p-4 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Investments</h1>
          <p className="text-sm text-slate-500">Money you have put into investments. Add a transaction with the category "Investments" to track it.</p>
        </div>
        <AddTransaction />
      </header>

      <section className="grid gap-5 sm:grid-cols-3">
        <MiniStat label="Total invested" value={money(total)} />
        <MiniStat label="This month" value={money(months[5].value)} />
        <MiniStat label="Monthly average (6 mo)" value={money(sixMonths / 6)} />
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle className="mb-3">Monthly contributions</CardTitle>
          <SimpleBar data={months.map(({ label, value }) => ({ label, value: Math.round(value) }))} />
        </Card>
        <Card>
          <CardTitle className="mb-3">Recent contributions</CardTitle>
          <ul className="divide-y divide-slate-100 text-sm">
            {rows.slice(0, 8).map((t) => (
              <li key={t.id} className="flex justify-between py-2.5">
                <span><span className="font-medium">{t.description}</span><br /><span className="text-xs text-slate-500">{t.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span></span>
                <span className="font-semibold">{money(t.amount)}</span>
              </li>
            ))}
            {!rows.length && <li className="py-2 text-slate-500">No investments yet.</li>}
          </ul>
        </Card>
      </section>
    </main>
  );
}
