"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { LayoutDashboard, Gamepad2, Timer, Users, Wallet, CalendarDays, Receipt, BarChart3, Settings, LogOut, Menu, X } from "lucide-react";

const items = [
  ["/", "Dashboard", LayoutDashboard], ["/sessions", "Live sessions", Timer], ["/stations", "Gaming stations", Gamepad2],
  ["/bookings", "Bookings", CalendarDays], ["/customers", "Customers", Users], ["/payments", "Payments", Wallet],
  ["/expenses", "Expenses", Receipt, true], ["/reports", "Reports", BarChart3, true], ["/settings", "Settings", Settings, true],
] as const;

export default function Nav({ admin, user }: { admin: boolean; user: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <button aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-700"><Menu size={22} /></button>
        <p className="flex items-center gap-2 font-extrabold tracking-widest"><Logo size={32} /> GAMEZONE</p>
      </header>
      <div onClick={() => setOpen(false)} className={`fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] shrink-0 flex-col gap-1 overflow-y-auto p-4 transition-[transform,visibility] duration-300 ease-out lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-60 lg:translate-x-0 ${open ? "translate-x-0 max-lg:visible" : "-translate-x-full max-lg:invisible"}`}>
        <div className="mb-5 flex items-center justify-between px-2">
          <p className="brand flex items-center gap-2 text-lg font-extrabold tracking-widest"><Logo size={32} /> GAMEZONE</p>
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 lg:hidden"><X size={20} /></button>
        </div>
        {items.filter(i => admin || !i[3]).map(([href, label, Icon]) => (
          <a key={href} href={href} aria-current={path === href ? "page" : undefined}
            className="flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-3 font-medium lg:py-2.5">
            <Icon size={19} /> {label}
          </a>
        ))}
        <div className="mt-auto border-t border-white/10 pt-3">
          <p className="px-3 pb-1 text-sm">Signed in as <b className="text-white">{user}</b></p>
          <button className="flex items-center gap-3 whitespace-nowrap px-3 py-2" onClick={async () => { await fetch("/api/auth", { method: "DELETE" }); location.href = "/login"; }}><LogOut size={18} /> Log out</button>
        </div>
      </aside>
    </>
  );
}
