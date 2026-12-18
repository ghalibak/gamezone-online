import { notFound, redirect } from "next/navigation";
import { TZ } from "@/lib/time";
import { currentUser } from "@/lib/guard";
import { db } from "@/lib/db";
import { activeMs, inr } from "@/lib/billing";
import Logo from "@/lib/Logo";
import Print from "./Print";
export const dynamic = "force-dynamic";

export default async function Receipt({ params }: { params: Promise<{ id: string }> }) {
  if (!(await currentUser())) redirect("/login");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const s = await db.session.findUnique({ where: { id }, include: { customer: true, station: true, payments: true } });
  if (!s) notFound();
  const cafe = await db.setting.findUnique({ where: { id: 1 } });
  const paid = s.payments.reduce((n, p) => n + p.amountPaise, 0);
  const date = (d: Date) => d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: TZ });
  const minutes = s.endedAt ? Math.max(1, Math.ceil(activeMs(s, +s.endedAt) / 60000)) : null;
  const balance = s.amountPaise === null ? null : s.amountPaise - paid;
  const status = balance === null ? ["SESSION IN PROGRESS", "text-violet-700 border-violet-700"] : balance <= 0 ? ["PAID", "text-emerald-700 border-emerald-700"] : ["BALANCE DUE", "text-rose-700 border-rose-700"];
  const lines: [string, string][] = [
    ["Time", minutes ? `${minutes} min` : "In progress"], ["Rate", `${inr(s.ratePaise)}/hr`], ["Amount", s.amountPaise === null ? "-" : inr(s.amountPaise)],
  ];
  return (
    <div className="mx-auto max-w-2xl space-y-5 rounded-2xl bg-white p-5 shadow-lg sm:space-y-6 sm:p-8 print:p-0 print:shadow-none">
      <header className="flex flex-col gap-4 border-b-2 border-[#635BDB] pb-4 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-3">
          <Logo size={48} />
          <div className="min-w-0"><h1 className="!text-2xl text-[#635BDB] sm:!text-3xl">{cafe?.name ?? "GAMEZONE"}</h1><p className="break-words text-sm text-slate-500">{cafe?.address} {cafe?.phone}</p></div>
        </div>
        <div className="sm:text-right">
          <p className="text-xl font-extrabold tracking-wide sm:text-2xl">INVOICE</p>
          <p className="text-sm text-slate-500">INV-{String(s.id).padStart(4, "0")}<br />{date(s.endedAt ?? s.startedAt)}</p>
        </div>
      </header>
      <section className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-xs font-bold uppercase text-slate-400">Billed to</p><p className="font-bold">{s.customer.name}</p><p className="text-slate-500">{s.customer.phone}</p></div>
        <p className={`rounded-lg border-2 px-3 py-1 text-sm font-extrabold tracking-wider ${status[1]}`}>{status[0]}</p>
      </section>

      <div className="space-y-2 rounded-xl border border-slate-200 p-4 sm:hidden">
        <p className="font-bold">{s.station.name} <span className="font-normal text-slate-500">({s.station.category})</span></p>
        {lines.map(([k, v]) => <p key={k} className="flex justify-between gap-3"><span className="text-slate-500">{k}</span><b className={k === "Amount" ? "text-lg" : "font-semibold"}>{v}</b></p>)}
      </div>
      <table className="hidden w-full text-left sm:table">
        <thead><tr><th className="p-2">Description</th><th className="p-2">Time</th><th className="p-2">Rate</th><th className="p-2 text-right">Amount</th></tr></thead>
        <tbody><tr className="border-b border-slate-100">
          <td className="p-2">{s.station.name} ({s.station.category})</td><td className="p-2">{lines[0][1]}</td><td className="p-2">{lines[1][1]}</td><td className="p-2 text-right font-bold">{lines[2][1]}</td>
        </tr></tbody>
      </table>

      <section className="space-y-2">
        <p className="text-xs font-bold uppercase text-slate-400">Payments</p>
        {!s.payments.length && <p className="text-slate-500">No payments recorded.</p>}
        {s.payments.map(p => (
          <p key={p.id} className="flex items-start justify-between gap-3"><span>{p.method}<br /><span className="text-xs text-slate-500">{date(p.createdAt)}</span></span><b>{inr(p.amountPaise)}</b></p>
        ))}
      </section>
      <section className="w-full space-y-1 border-t pt-3 sm:ml-auto sm:max-w-xs">
        {s.amountPaise !== null && <p className="flex justify-between"><span>Total</span><b>{inr(s.amountPaise)}</b></p>}
        <p className="flex justify-between"><span>Paid</span><b>{inr(paid)}</b></p>
        {balance !== null && <p className="flex justify-between text-lg font-extrabold"><span>{balance < 0 ? "Refund due" : "Balance"}</span><span>{inr(Math.abs(balance))}</span></p>}
      </section>
      <p className="text-center text-slate-500">Thank you for playing with us!</p>
      <Print />
    </div>
  );
}
