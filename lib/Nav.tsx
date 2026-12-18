"use client";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Gamepad2, Timer, Users, Wallet, CalendarDays, Receipt, BarChart3, Settings, LogOut } from "lucide-react";

const items = [
  ["/", "Dashboard", LayoutDashboard], ["/sessions", "Live sessions", Timer], ["/stations", "Gaming stations", Gamepad2],
  ["/bookings", "Bookings", CalendarDays], ["/customers", "Customers", Users], ["/payments", "Payments", Wallet],
  ["/expenses", "Expenses", Receipt, true], ["/reports", "Reports", BarChart3, true], ["/settings", "Settings", Settings, true],
] as const;

export default function Nav({ admin, user }: { admin: boolean; user: string }) {
  const path = usePathname();
  return (
    <aside className="bg-white border-b md:border-b-0 md:border-r border-slate-200 p-4 md:w-60 md:h-screen md:sticky md:top-0 flex md:flex-col gap-1 overflow-auto">
      <p className="hidden md:flex items-center gap-2 text-lg font-bold mb-5 px-2"><Gamepad2 color="#635BDB" /> GAMEZONE</p>
      {items.filter(i => admin || !i[3]).map(([href, label, Icon]) => (
        <a key={href} href={href} aria-current={path === href ? "page" : undefined}
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium whitespace-nowrap ${path === href ? "bg-[#635BDB] text-white" : "text-slate-600 hover:bg-slate-100"}`}>
          <Icon size={18} /> {label}
        </a>
      ))}
      <div className="md:mt-auto md:border-t border-slate-200 md:pt-3">
        <p className="hidden md:block px-3 text-sm text-slate-500">Signed in as <b>{user}</b></p>
        <button className="flex items-center gap-3 px-3 py-2 text-slate-600 whitespace-nowrap" onClick={async () => { await fetch("/api/auth", { method: "DELETE" }); location.href = "/login"; }}><LogOut size={18} /> Log out</button>
      </div>
    </aside>
  );
}
