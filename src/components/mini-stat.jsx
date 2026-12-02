import { Card } from "@/components/ui/card";

export const MiniStat = ({ label, value, hint }) => (
  <Card>
    <div className="text-sm text-slate-500">{label}</div>
    <div className="mt-2 text-3xl font-bold tracking-tight">{value}</div>
    {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
  </Card>
);
