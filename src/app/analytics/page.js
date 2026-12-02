import { getUserId } from "@/lib/current-user";
import { getDashboard } from "@/lib/dashboard";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/utils";
import { Card, CardTitle } from "@/components/ui/card";
import { MiniStat } from "@/components/mini-stat";
import { CashFlowChart, ExpenseDonut } from "@/components/charts";

export const dynamic = "force-dynamic";

export default async function Analytics() {
  const userId = await getUserId();
  const d = await getDashboard(userId);

  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const spend = await prisma.transaction.findMany({ where: { userId, type: "EXPENSE", date: { gte: start } } });
  const byCat = {};
  for (const t of spend) byCat[t.category] = (byCat[t.category] || 0) + t.amount;
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const topTotal = top.reduce((s, [, v]) => s + v, 0) || 1;

  const savingsRate = d.cur.income ? Math.round(((d.cur.income - d.cur.expense) / d.cur.income) * 100) : 0;
  const avgSpend = d.months.reduce((s, m) => s + m.expense, 0) / 6;

  return (
    <main className="mx-auto max-w-7xl space-y-5 p-4 md:p-8">
      <header>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-sm text-slate-500">Trends from the last six months.</p>
      </header>

      <section className="grid gap-5 sm:grid-cols-3">
        <MiniStat label="Savings rate (this month)" value={`${savingsRate}%`} hint="Share of income you kept" />
        <MiniStat label="Average monthly spending" value={money(avgSpend)} hint="Across 6 months" />
        <MiniStat label="Top spending category" value={top[0]?.[0] || "None"} hint={top[0] ? money(top[0][1]) + " in 6 months" : ""} />
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2"><CardTitle className="mb-3">Income vs expense</CardTitle><CashFlowChart data={d.months} /></Card>
        <Card><CardTitle className="mb-4">This month's spending</CardTitle>{d.categories.length ? <ExpenseDonut data={d.categories} /> : <p className="text-sm text-slate-500">No expenses this month.</p>}</Card>
      </section>

      <Card>
        <CardTitle className="mb-4">Top categories (6 months)</CardTitle>
        <ul className="space-y-4">
          {top.map(([name, value]) => (
            <li key={name}>
              <div className="mb-1 flex justify-between text-sm"><span>{name}</span><span className="text-slate-500">{money(value)} · {Math.round((value / topTotal) * 100)}%</span></div>
              <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand" style={{ width: `${(value / topTotal) * 100}%` }} /></div>
            </li>
          ))}
          {!top.length && <li className="text-sm text-slate-500">No spending data yet.</li>}
        </ul>
      </Card>
    </main>
  );
}
