"use client";
import { useRouter } from "next/navigation";
import { CalendarDays, Download, Filter } from "lucide-react";

const pill = "flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm shadow-sm";

export function Toolbar({ month, type }) {
  const router = useRouter();
  const go = (next) => {
    const p = new URLSearchParams({ month, ...(type ? { type } : {}), ...next });
    if (!p.get("type")) p.delete("type");
    router.push(`/?${p}`);
  };

  const exportCsv = async () => {
    const rows = await (await fetch("/api/transactions")).json();
    const csv = ["Date,Description,Category,Type,Amount", ...rows.map((r) =>
      [r.date.slice(0, 10), `"${r.description.replace(/"/g, '""')}"`, r.category, r.type, r.amount].join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "transactions.csv";
    a.click();
  };

  return (
    <div className="flex items-center gap-2">
      <label className={pill}><CalendarDays size={16} />
        <input type="month" value={month} onChange={(e) => e.target.value && go({ month: e.target.value })} aria-label="Month" className="bg-transparent outline-none" />
      </label>
      <button type="button" onClick={exportCsv} aria-label="Export CSV" className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm hover:bg-blue-50" suppressHydrationWarning><Download size={17} /></button>
      <label className={pill}><Filter size={16} />
        <select value={type || ""} onChange={(e) => go({ type: e.target.value })} aria-label="Filter transactions" className="bg-transparent outline-none">
          <option value="">All</option><option value="INCOME">Income</option><option value="EXPENSE">Expense</option>
        </select>
      </label>
    </div>
  );
}
