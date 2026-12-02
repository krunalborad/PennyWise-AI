import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...a) => twMerge(clsx(a));
export const money = (n, d = 0) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: d, minimumFractionDigits: d }).format(n);
export const pct = (cur, prev) => (prev ? ((cur - prev) / prev) * 100 : 0);
