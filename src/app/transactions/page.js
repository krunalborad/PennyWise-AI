import Link from "next/link";
import { getUserId } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { money, cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AddTransaction } from "@/components/add-transaction";
import { DeleteTransaction } from "@/components/delete-transaction";

export const dynamic = "force-dynamic";
const PER_PAGE = 15;

export default async function Transactions({ searchParams }) {
  const sp = await searchParams;
  const q = (sp?.q || "").trim();
  const type = ["INCOME", "EXPENSE"].includes(sp?.type) ? sp.type : "";
  const userId = await getUserId();

  let rows = await prisma.transaction.findMany({ where: { userId }, orderBy: { date: "desc" }, take: 1000 });
  const needle = q.toLowerCase();
  rows = rows.filter(
    (t) => (!type || t.type === type) && (!needle || t.description.toLowerCase().includes(needle) || t.category.toLowerCase().includes(needle))
  );

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const page = Math.min(Math.max(1, Number(sp?.page) || 1), pages);
  const view = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const link = (p) => `/transactions?${new URLSearchParams({ ...(q ? { q } : {}), ...(type ? { type } : {}), page: String(p) })}`;

  return (
    <main className="mx-auto max-w-7xl space-y-5 p-4 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Transactions</h1>
          <p className="text-sm text-slate-500">{rows.length} transactions found</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form className="flex flex-wrap items-center gap-2">
            <input name="q" defaultValue={q} placeholder="Search transactions" aria-label="Search" className="w-52 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand" />
            <select name="type" defaultValue={type} aria-label="Type" className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none">
              <option value="">All</option><option value="INCOME">Income</option><option value="EXPENSE">Expense</option>
            </select>
            <Button variant="ghost">Search</Button>
          </form>
          <AddTransaction />
        </div>
      </header>

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs uppercase text-slate-500">
            <tr><th className="pb-3">Date</th><th className="pb-3">Description</th><th className="pb-3">Category</th><th className="pb-3">Status</th><th className="pb-3 text-right">Amount</th><th className="pb-3"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {view.map((t) => (
              <tr key={t.id}>
                <td className="py-3 text-slate-500">{t.date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
                <td className="py-3 font-medium">{t.description}</td>
                <td className="py-3"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">{t.category}</span></td>
                <td className="py-3"><span className={cn("rounded-full px-2.5 py-1 text-xs", t.status === "Pending" ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600")}>{t.status}</span></td>
                <td className={cn("py-3 text-right font-semibold", t.type === "INCOME" ? "text-emerald-600" : "text-rose-600")}>{t.type === "INCOME" ? "+" : "-"}{money(t.amount, 2)}</td>
                <td className="py-3 text-right"><DeleteTransaction id={t.id} /></td>
              </tr>
            ))}
            {!view.length && <tr><td colSpan={6} className="py-6 text-center text-slate-500">No transactions match your search.</td></tr>}
          </tbody>
        </table>
      </Card>

      <nav className="flex items-center justify-between text-sm" aria-label="Pagination">
        {page > 1 ? <Link href={link(page - 1)} className="rounded-full bg-white px-4 py-2 shadow-sm">Previous</Link> : <span />}
        <span className="text-slate-500">Page {page} of {pages}</span>
        {page < pages ? <Link href={link(page + 1)} className="rounded-full bg-white px-4 py-2 shadow-sm">Next</Link> : <span />}
      </nav>
    </main>
  );
}
