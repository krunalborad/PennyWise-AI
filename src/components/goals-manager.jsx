"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/utils";

const field = "w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand";

const call = (method, body, qs = "") =>
  fetch(`/api/goals${qs}`, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });

export function GoalsManager({ goals }) {
  const router = useRouter();
  const [error, setError] = useState("");

  const add = async (e) => {
    e.preventDefault();
    const form = e.target;
    const r = await call("POST", Object.fromEntries(new FormData(form)));
    if (!r.ok) return setError((await r.json().catch(() => ({}))).error || "Could not save the goal.");
    form.reset(); setError(""); router.refresh();
  };

  const addSavings = async (e, id) => {
    e.preventDefault();
    const form = e.target;
    await call("PATCH", { id, add: new FormData(form).get("amount") });
    form.reset(); router.refresh();
  };

  const remove = async (id) => {
    if (!confirm("Delete this goal?")) return;
    await call("DELETE", null, `?id=${id}`);
    router.refresh();
  };

  return (
    <section className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        {goals.map((g) => {
          const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
          return (
            <Card key={g.id}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-semibold">{g.name}</div>
                  <div className="text-sm text-slate-500">{money(g.saved)} of {money(g.target)} · {pct}%</div>
                </div>
                <button type="button" onClick={() => remove(g.id)} aria-label="Delete goal" className="rounded-full p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" suppressHydrationWarning><Trash2 size={16} /></button>
              </div>
              <div className="my-3 h-2.5 rounded-full bg-slate-100"><div className="h-2.5 rounded-full bg-gradient-to-r from-blue-700 to-cyan-400" style={{ width: `${pct}%` }} /></div>
              <form onSubmit={(e) => addSavings(e, g.id)} className="flex gap-2">
                <input name="amount" type="number" step="0.01" required placeholder="Amount (negative to withdraw)" aria-label="Amount to add" className={field} />
                <Button>Add</Button>
              </form>
            </Card>
          );
        })}
        {!goals.length && <Card><p className="text-sm text-slate-500">No goals yet. Create your first one on the right.</p></Card>}
      </div>

      <Card className="h-fit">
        <CardTitle className="mb-4">New goal</CardTitle>
        <form onSubmit={add} className="space-y-3">
          <input name="name" placeholder="Goal name, e.g. New laptop" required className={field} />
          <input name="target" type="number" step="0.01" min="1" placeholder="Target amount" required className={field} />
          <input name="saved" type="number" step="0.01" min="0" placeholder="Already saved (optional)" className={field} />
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <Button className="w-full">Create goal</Button>
        </form>
      </Card>
    </section>
  );
}
