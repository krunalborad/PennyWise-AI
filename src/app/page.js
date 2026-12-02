import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { getUserId } from "@/lib/current-user";
import { getDashboard } from "@/lib/dashboard";
import { money, pct, cn } from "@/lib/utils";
import { Card, CardTitle } from "@/components/ui/card";
import { CashFlowChart, ExpenseDonut } from "@/components/charts";
import { AiInsightCard, AskBar } from "@/components/ai-panel";
import { AddTransaction } from "@/components/add-transaction";
import { Toolbar } from "@/components/toolbar";

export const dynamic = "force-dynamic";

function Stat({ label, value, delta, goodWhenUp = true, icon: Icon }) {
  const up = delta >= 0, good = up === goodWhenUp;
  return (
    <Card>
      <div className="flex items-center gap-2 text-sm text-slate-500"><span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-white"><Icon size={15} /></span>{label}</div>
      <div className="mt-3 flex items-end justify-between">
        <span className="text-3xl font-bold tracking-tight">{value}</span>
        {delta !== undefined && <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", good ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600")}>{up ? "+" : ""}{delta.toFixed(1)}%</span>}
      </div>
    </Card>
  );
}

export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(sp?.month || "") ? sp.month : new Date().toISOString().slice(0, 7);
  const type = sp?.type === "INCOME" || sp?.type === "EXPENSE" ? sp.type : "";
  const d = await getDashboard(await getUserId(), month, type);

  return (
    <main className="mx-auto max-w-7xl space-y-5 p-4 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Overview</h1>
          <p className="text-sm text-slate-500">Your financial health at a glance, with AI-driven insights and trends.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AskBar />
          <Toolbar month={month} type={type} />
          <AddTransaction />
        </div>
      </header>

      <section className="grid gap-5 sm:grid-cols-3">
        <Stat label="Total balance" value={money(d.balance)} icon={ArrowUpRight} />
        <Stat label="Monthly income" value={money(d.cur.income)} delta={pct(d.cur.income, d.prev.income)} icon={ArrowDownLeft} />
        <Stat label="Monthly expense" value={money(d.cur.expense)} delta={pct(d.cur.expense, d.prev.expense)} goodWhenUp={false} icon={ArrowUpRight} />
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2"><CardTitle className="mb-3">Monthly cash flow</CardTitle><CashFlowChart data={d.months} /></Card>
        <Card><CardTitle className="mb-4">Expense breakdown</CardTitle>{d.categories.length ? <ExpenseDonut data={d.categories} /> : <p className="text-sm text-slate-500">No expenses this month. Add a transaction to see the breakdown.</p>}</Card>
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <AiInsightCard />
        <Card>
          <CardTitle className="mb-4">Saving goals</CardTitle>
          <ul className="space-y-4">
            {d.goals.map((g) => (
              <li key={g.id}>
                <div className="mb-1 flex justify-between text-sm"><span>{g.name}</span><span className="text-slate-500">{money(g.saved)} of {money(g.target)}</span></div>
                <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand" style={{ width: `${Math.min(100, (g.saved / g.target) * 100)}%` }} /></div>
              </li>
            ))}
            {!d.goals.length && <p className="text-sm text-slate-500">No goals yet.</p>}
          </ul>
        </Card>
        <Card className="overflow-x-auto">
          <CardTitle className="mb-3">Latest transactions</CardTitle>
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-slate-100">
              {d.recent.map((t) => (
                <tr key={t.id}>
                  <td className="py-2.5"><div className="font-medium">{t.description}</div><div className="text-xs text-slate-500">{t.category} · {new Date(t.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}{t.status === "Pending" ? " · Pending" : ""}</div></td>
                  <td className={cn("py-2.5 text-right font-semibold", t.type === "INCOME" ? "text-emerald-600" : "text-rose-600")}>{t.type === "INCOME" ? "+" : "-"}{money(t.amount)}</td>
                </tr>
              ))}
              {!d.recent.length && <tr><td className="py-3 text-slate-500">No transactions for this filter.</td></tr>}
            </tbody>
          </table>
        </Card>
      </section>
    </main>
  );
}
