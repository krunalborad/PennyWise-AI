"use client";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export function DeleteTransaction({ id }) {
  const router = useRouter();
  const remove = async () => {
    if (!confirm("Delete this transaction?")) return;
    await fetch(`/api/transactions?id=${id}`, { method: "DELETE" });
    router.refresh();
  };
  return (
    <button type="button" onClick={remove} aria-label="Delete transaction" className="rounded-full p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" suppressHydrationWarning>
      <Trash2 size={16} />
    </button>
  );
}
