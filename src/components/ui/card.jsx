import { cn } from "@/lib/utils";
export const Card = ({ className, ...p }) => (
  <div className={cn("rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(15,27,61,.04),0_8px_24px_-12px_rgba(15,27,61,.12)]", className)} {...p} />
);
export const CardTitle = ({ className, ...p }) => <h2 className={cn("text-base font-semibold text-ink", className)} {...p} />;
