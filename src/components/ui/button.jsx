import { cn } from "@/lib/utils";
const v = {
  primary: "bg-brand text-white hover:bg-blue-800",
  soft: "bg-white text-brand hover:bg-blue-50",
  ghost: "bg-transparent text-ink hover:bg-slate-100 border border-slate-200",
};
export const Button = ({ variant = "primary", className, ...p }) => (
  <button suppressHydrationWarning className={cn("inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50", v[variant], className)} {...p} />
);
