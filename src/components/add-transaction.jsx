"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const CATS = ["Essentials", "Dining", "Shopping", "Subscription", "Investments", "Salary", "Freelance", "Other"];
const field = "w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand";

export function AddTransaction() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const submit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    const r = await fetch("/api/transactions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) return setError((await r.json()).error);
    setOpen(false); setError(""); router.refresh();
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}><Plus size={16} /> Add transaction</Button>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" onClick={() => setOpen(false)}>
          <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm space-y-3 rounded-3xl bg-white p-6">
            <h3 className="text-lg font-semibold text-ink">Add transaction</h3>
            <input name="description" placeholder="Description" required className={field} />
            <input name="amount" type="number" step="0.01" min="0" placeholder="Amount" required className={field} />
            <div className="flex gap-2">
              <select name="type" className={field}><option value="EXPENSE">Expense</option><option value="INCOME">Income</option></select>
              <select name="category" className={field}>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
            </div>
            <input name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} className={field} />
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button>Save transaction</Button></div>
          </form>
        </div>
      )}
    </>
  );
}
