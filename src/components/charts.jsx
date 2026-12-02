"use client";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import { money } from "@/lib/utils";

export function CashFlowChart({ data }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ left: -10, right: 8, top: 8 }}>
          <defs>
            <linearGradient id="inc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1d4ed8" stopOpacity={0.25} /><stop offset="100%" stopColor="#1d4ed8" stopOpacity={0} /></linearGradient>
            <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22d3ee" stopOpacity={0.3} /><stop offset="100%" stopColor="#22d3ee" stopOpacity={0} /></linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#e8edf7" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} tickFormatter={(v) => `$${v / 1000}k`} />
          <Tooltip formatter={(v) => money(v)} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 8px 24px rgba(15,27,61,.15)" }} />
          <Area type="monotone" dataKey="income" name="Income" stroke="#1d4ed8" strokeWidth={2.5} fill="url(#inc)" />
          <Area type="monotone" dataKey="expense" name="Expense" stroke="#22d3ee" strokeWidth={2.5} fill="url(#exp)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

const COLORS = ["#1d4ed8", "#22d3ee", "#a5b4fc", "#60a5fa", "#cbd5e1"];

export function ExpenseDonut({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div>
      <div className="relative mx-auto h-44 w-44">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={58} outerRadius={80} paddingAngle={3} cornerRadius={6} stroke="none">
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={(v) => money(v)} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div><div className="text-xl font-bold text-ink">{money(total)}</div><div className="text-xs text-slate-500">this month</div></div>
        </div>
      </div>
      <ul className="mt-4 space-y-1.5 text-sm">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />{d.name}</span>
            <span className="font-medium text-ink">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
