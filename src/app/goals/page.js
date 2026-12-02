import { getUserId } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/utils";
import { MiniStat } from "@/components/mini-stat";
import { GoalsManager } from "@/components/goals-manager";

export const dynamic = "force-dynamic";

export default async function Goals() {
  const goals = await prisma.goal.findMany({ where: { userId: await getUserId() }, orderBy: { id: "asc" } });
  const saved = goals.reduce((s, g) => s + g.saved, 0);
  const target = goals.reduce((s, g) => s + g.target, 0);

  return (
    <main className="mx-auto max-w-7xl space-y-5 p-4 md:p-8">
      <header>
        <h1 className="text-3xl font-bold">Goals & Savings</h1>
        <p className="text-sm text-slate-500">Set targets and track your progress.</p>
      </header>
      <section className="grid gap-5 sm:grid-cols-3">
        <MiniStat label="Total saved" value={money(saved)} />
        <MiniStat label="Total target" value={money(target)} />
        <MiniStat label="Overall progress" value={`${target ? Math.round((saved / target) * 100) : 0}%`} />
      </section>
      <GoalsManager goals={goals} />
    </main>
  );
}
