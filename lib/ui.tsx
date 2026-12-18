import type { LucideIcon } from "lucide-react";

const tones: Record<string, string> = {
  green: "bg-emerald-100 text-emerald-800", red: "bg-rose-100 text-rose-800", amber: "bg-amber-100 text-amber-800",
  slate: "bg-slate-100 text-slate-700", violet: "bg-violet-100 text-violet-800",
};
export const Badge = ({ tone = "slate", children }: { tone?: string; children: React.ReactNode }) =>
  <span className={`rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${tones[tone]}`}>{children}</span>;

export const PageHeader = ({ title, subtitle, children }: { title: string; subtitle: string; children?: React.ReactNode }) => (
  <div className="flex flex-wrap items-end gap-3">
    <div className="flex-1"><h1>{title}</h1><p className="text-slate-500">{subtitle}</p></div>
    {children && <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:[&>*]:flex-1">{children}</div>}
  </div>
);
export const Stat = ({ label, value, tone }: { label: string; value: string | number; tone?: "good" | "bad" }) => (
  <div className="bg-white rounded-xl border p-4">
    <p className="text-sm text-slate-500">{label}</p>
    <p className={`text-2xl font-extrabold tabular-nums ${tone === "good" ? "text-emerald-600" : tone === "bad" ? "text-rose-600" : ""}`}>{value}</p>
  </div>
);
export const Empty = ({ icon: Icon, text }: { icon: LucideIcon; text: string }) => (
  <div className="grid place-items-center gap-2 rounded-xl border border-dashed border-slate-300 py-12 text-slate-500"><Icon size={32} /><p>{text}</p></div>
);
export const Avatar = ({ name }: { name: string }) => (
  <span aria-hidden className="grid place-items-center shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-[#7b6ff0] to-[#4a3fbd] text-white font-bold">
    {name.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase()).join("")}
  </span>
);
