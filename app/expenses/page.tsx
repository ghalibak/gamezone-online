"use client";
import { useState } from "react";
import { Receipt } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { inr } from "@/lib/billing";
import { Badge, Empty, PageHeader, Stat } from "@/lib/ui";

const today = () => new Date().toLocaleDateString("en-CA");
const blank = () => ({ id: 0, date: today(), category: "", description: "", amount: "" });

export default function Expenses() {
  const { data, error, send } = useApi<any>("/api/expenses");
  const [f, setF] = useState(blank());
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const shown = data.filter(x => (!from || x.date >= from) && (!to || x.date <= to));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (await send("POST", { ...f, amountPaise: Math.round(Number(f.amount) * 100) })) setF({ ...blank(), date: f.date });
  }
  const bind = (k: "date" | "category" | "description" | "amount") => ({
    className: "field", "aria-label": k, value: f[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value }),
  });

  return (
    <div className="max-w-5xl space-y-4">
      <PageHeader title="Expenses" subtitle="Record what the cafe spends" />
      <form onSubmit={save} className="flex flex-wrap gap-2">
        <input type="date" required {...bind("date")} />
        <input placeholder="Category" required {...bind("category")} />
        <input placeholder="Description" {...bind("description")} />
        <input type="number" min="0.01" step="0.01" placeholder="Amount ₹" required {...bind("amount")} />
        <button className="btn">{f.id ? "Save changes" : "Add expense"}</button>
        {f.id > 0 && <button type="button" onClick={() => setF(blank())}>Cancel</button>}
      </form>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-slate-500">Show from</span>
        <input type="date" className="field" aria-label="From date" value={from} onChange={e => setFrom(e.target.value)} />
        <span className="text-slate-500">to</span>
        <input type="date" className="field" aria-label="To date" value={to} onChange={e => setTo(e.target.value)} />
        {(from || to) && <button className="field" onClick={() => { setFrom(""); setTo(""); }}>Clear</button>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Stat label={from || to ? "Total in range" : "Total spent"} value={inr(shown.reduce((n, x) => n + x.amountPaise, 0))} />
        <Stat label="Entries" value={shown.length} />
      </div>
      {!shown.length && <Empty icon={Receipt} text="No expenses recorded." />}
      {shown.map(x => (
        <div key={x.id} className="flex flex-wrap items-center gap-3 bg-white rounded-xl border border-slate-200 p-4">
          <Badge tone="violet">{x.category}</Badge>
          <p className="flex-1">{x.description || <span className="text-slate-400">No description</span>}<br /><span className="text-sm text-slate-500">{x.date}</span></p>
          <b>{inr(x.amountPaise)}</b>
          <button className="field" onClick={() => setF({ id: x.id, date: x.date, category: x.category, description: x.description, amount: String(x.amountPaise / 100) })}>Edit</button>
          <button className="field" onClick={() => confirm("Delete this expense?") && send("DELETE", undefined, `?id=${x.id}`)}>Delete</button>
        </div>
      ))}
    </div>
  );
}
