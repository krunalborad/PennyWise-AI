"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Wallet, LayoutGrid, ArrowLeftRight, TrendingUp, Target, PieChart, Search, Settings, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Dashboard", icon: LayoutGrid },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/investments", label: "Investments", icon: TrendingUp },
  { href: "/goals", label: "Goals & Savings", icon: Target },
  { href: "/analytics", label: "Analytics", icon: PieChart },
];

const NOTES = [
  "You spent 25% more on subscriptions this month.",
  "Weekend spending is above your usual average.",
  "Salary deposit received.",
];

function IconBtn({ label, children, onClick, href }) {
  const cls = "relative grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-sm hover:bg-blue-50";
  return href ? (
    <Link href={href} aria-label={label} className={cls}>{children}</Link>
  ) : (
    <button type="button" aria-label={label} onClick={onClick} className={cls} suppressHydrationWarning>{children}</button>
  );
}

export function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menu, setMenu] = useState(null);

  const search = (e) => {
    e.preventDefault();
    const q = new FormData(e.target).get("q");
    router.push(`/transactions?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
  };

  return (
    <nav className="sticky top-0 z-40 bg-canvas/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-ink">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-700 to-cyan-400 text-white"><Wallet size={18} /></span>
          PennyWise AI
        </Link>

        <div className="order-3 w-full overflow-x-auto md:order-none md:w-auto">
          <ul className="flex w-max gap-1 rounded-full bg-white p-1.5 shadow-sm">
            {TABS.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? path === "/" : path.startsWith(href);
              return (
                <li key={href}>
                  <Link href={href} className={cn("flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors", active ? "bg-gradient-to-r from-blue-700 to-blue-500 text-white" : "text-ink hover:bg-slate-100")}>
                    <Icon size={15} />{label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative flex items-center gap-2">
          {searchOpen && (
            <form onSubmit={search}>
              <input autoFocus name="q" placeholder="Search transactions" aria-label="Search transactions" className="w-44 rounded-full border border-blue-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand" />
            </form>
          )}
          <IconBtn label="Search" onClick={() => setSearchOpen(!searchOpen)}><Search size={18} /></IconBtn>
          <IconBtn label="Settings" href="/settings"><Settings size={18} /></IconBtn>
          <IconBtn label="Notifications" onClick={() => setMenu(menu === "bell" ? null : "bell")}>
            <Bell size={18} />
            <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-rose-500 text-[10px] font-bold text-white">{NOTES.length}</span>
          </IconBtn>
          <button type="button" aria-label="Profile" onClick={() => setMenu(menu === "user" ? null : "user")} suppressHydrationWarning
            className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-cyan-300 to-blue-600 text-sm font-bold text-white">DU</button>

          {menu && (
            <div className="absolute right-0 top-14 w-72 rounded-2xl bg-white p-3 shadow-xl">
              {menu === "bell" ? (
                <ul className="space-y-2 text-sm">
                  {NOTES.map((n) => <li key={n} className="rounded-xl bg-slate-50 p-3">{n}</li>)}
                </ul>
              ) : (
                <div className="text-sm">
                  <div className="border-b border-slate-100 px-2 pb-3"><div className="font-semibold">Demo User</div><div className="text-slate-500">demo@PennyWise AI.app</div></div>
                  <Link href="/settings" onClick={() => setMenu(null)} className="mt-2 block rounded-xl px-2 py-2 hover:bg-slate-100">Settings</Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
