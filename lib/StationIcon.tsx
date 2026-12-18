import { Gamepad2, Dices } from "lucide-react";

export default function StationIcon({ category }: { category: string }) {
  const box = "grid place-items-center shrink-0 w-12 h-12 rounded-2xl text-white";
  if (category === "PS5") return <span aria-hidden className={`${box} bg-blue-600`}><Gamepad2 size={26} /></span>;
  if (category === "Other Games") return <span aria-hidden className={`${box} bg-amber-500`}><Dices size={26} /></span>;
  const pool = category === "8-Ball Pool";
  return (
    <span aria-hidden className={`${box} ${pool ? "bg-emerald-700" : "bg-green-900"}`}>
      <span className={`grid place-items-center w-7 h-7 rounded-full ${pool ? "bg-slate-950" : "bg-red-600"}`}>
        {pool ? <span className="grid place-items-center w-4 h-4 rounded-full bg-white text-slate-950 text-[11px] font-bold">8</span> : <span className="w-2 h-2 rounded-full bg-white/70 -translate-x-1 -translate-y-1" />}
      </span>
    </span>
  );
}
