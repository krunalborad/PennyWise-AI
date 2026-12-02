"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { money } from "@/lib/utils";

export function SimpleBar({ data, color = "#1d4ed8" }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ left: -10, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} stroke="#e8edf7" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} tickFormatter={(v) => `$${v}`} />
          <Tooltip formatter={(v) => money(v)} cursor={{ fill: "#f1f5f9" }} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 8px 24px rgba(15,27,61,.15)" }} />
          <Bar dataKey="value" name="Amount" fill={color} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
