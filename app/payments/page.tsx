"use client";
import { useState } from "react";
import { useApi } from "@/lib/useApi";
import { Wallet } from "lucide-react";
import { inr } from "@/lib/billing";
import { Badge, Empty, PageHeader, Stat } from "@/lib/ui";

function Row({ s, pay }: { s: any; pay: (body: object) => Promise<boolean> }) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Cash");
  const [busy, setBusy] = useState(false);
  const paid = s.payments.reduce((n: number, p: any) => n + p.amountPaise, 0);
  const due = s.endedAt ? s.amountPaise - paid : null;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    if (await pay({ sessionId: s.id, method, amountPaise: Math.round(Number(amount) * 100) })) setAmount("");
    setBusy(false);
  }
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
      <div className="flex items-center gap-3">
        <p className="flex-1"><b>{s.customer.name}</b>, {s.station.name}<br /><span className="text-sm text-slate-500">{new Date(s.startedAt).toLocaleString("en-IN")}</span></p>
        <Badge tone={due === null ? "violet" : due <= 0 ? "green" : paid > 0 ? "amber" : "red"}>{due === null ? "Running" : due <= 0 ? "Paid" : paid > 0 ? "Part paid" : "Unpaid"}</Badge>
      </div>
      {due !== null && s.amountPaise > 0 && <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-emerald-500" style={{ width: Math.min(100, (paid / s.amountPaise) * 100) + "%" }} /></div>}
      <p>
        {due === null ? "Session running" : `Bill ${inr(s.amountPaise)}`}, paid {inr(paid)}
        {due !== null && <b>{due < 0 ? `, refund due ${inr(-due)}` : `, balance ${inr(due)}`}</b>}
        {" "}<a className="text-[#635BDB]" href={`/receipt/${s.id}`}>Receipt</a>
      </p>
      {(due === null || due > 0) && (
        <form onSubmit={submit} className="flex flex-wrap gap-2">
          <input className="field w-36" type="number" min="0.01" step="0.01" required placeholder="Amount ₹" value={amount} onChange={e => setAmount(e.target.value)} />
          <select className="field" aria-label="Method" value={method} onChange={e => setMethod(e.target.value)}>
            <option>Cash</option><option>UPI</option><option>Card</option>
          </select>
          <button className="btn" disabled={busy}>{due === null ? "Take advance" : "Record payment"}</button>
        </form>
      )}
    </div>
  );
}

export default function Payments() {
  const { data, error, send } = useApi<any>("/api/payments");
  return (
    <div className="max-w-5xl space-y-4">
      <PageHeader title="Payments" subtitle="Collect money and print receipts" />
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Collected, all time" value={inr(data.reduce((n, s) => n + s.payments.reduce((m: number, p: any) => m + p.amountPaise, 0), 0))} />
        <Stat label="Outstanding" tone="bad" value={inr(data.reduce((n, s) => n + (s.endedAt ? Math.max(0, s.amountPaise - s.payments.reduce((m: number, p: any) => m + p.amountPaise, 0)) : 0), 0))} />
      </div>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {!data.length && <Empty icon={Wallet} text="No sessions yet. Start one under Live sessions." />}
      {data.map(s => <Row key={s.id} s={s} pay={body => send("POST", body)} />)}
    </div>
  );
}
