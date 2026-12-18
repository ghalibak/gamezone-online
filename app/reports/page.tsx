"use client";
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { inr } from "@/lib/billing";
import { PageHeader, Stat } from "@/lib/ui";

type Row = (string | number)[];
const day = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return d.toLocaleDateString("en-CA"); };

export default function Reports() {
  const [from, setFrom] = useState(day());
  const [to, setTo] = useState(day());
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    setRows([]); setError("");
    fetch(`/api/reports?from=${from}&to=${to}`).then(async r => {
      const body = await r.json();
      if (!current) return;
      if (r.ok) setRows(body); else setError(body.error);
    }).catch(() => current && setError("Could not load the report."));
    return () => { current = false; };
  }, [from, to]);

  function exportCsv() {
    // Quote every cell and stop spreadsheet programs reading names as formulas
    const cell = (v: string | number) => `"${(typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : String(v)).replace(/"/g, '""')}"`;
    const csv = [["Section", "Name", "Count", "Amount INR"], ...rows].map(r => r.map(cell).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
    a.download = `report-${from}-to-${to}.csv`;
    a.click();
  }
  const range = (back: number) => { setFrom(day(back)); setTo(day()); };
  const month = (offset: number) => {
    const n = new Date(), iso = (d: Date) => d.toLocaleDateString("en-CA");
    setFrom(iso(new Date(n.getFullYear(), n.getMonth() + offset, 1)));
    setTo(iso(offset === 0 ? n : new Date(n.getFullYear(), n.getMonth() + offset + 1, 0)));
  };
  const money = (r?: Row) => inr(Math.round(Number(r?.[3] ?? 0) * 100));
  const sections = ["Station", "Customer"];

  return (
    <div className="max-w-5xl space-y-4">
      <PageHeader title="Reports" subtitle="Revenue, expenses and profit for any period">
        <button className="btn inline-flex items-center gap-2" disabled={!rows.length} onClick={exportCsv}><Download size={16} /> Export CSV</button>
      </PageHeader>
      <div className="flex flex-wrap gap-2">
        {[["Today", 0], ["Last 7 days", 6], ["Last 30 days", 29]].map(([l, d]) => <button key={l} className="field" onClick={() => range(d as number)}>{l}</button>)}
        <button className="field" onClick={() => month(0)}>This month</button>
        <button className="field" onClick={() => month(-1)}>Last month</button>
        <input type="date" aria-label="From" className="field" value={from} onChange={e => setFrom(e.target.value)} />
        <input type="date" aria-label="To" className="field" value={to} onChange={e => setTo(e.target.value)} />
      </div>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {rows.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Collected" value={money(rows[0])} />
          <Stat label="Expenses" value={money(rows[1])} />
          <Stat label="Profit" value={money(rows[2])} tone={Number(rows[2]?.[3]) >= 0 ? "good" : "bad"} />
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {sections.map(sec => (
          <section key={sec} className="bg-white rounded-xl border p-4">
            <h2 className="font-bold mb-2">By {sec.toLowerCase()}</h2>
            {!rows.some(r => r[0] === sec) && <p className="text-slate-500">No finished sessions in this period.</p>}
            {rows.filter(r => r[0] === sec).map((r, i) => (
              <p key={i} className="flex justify-between gap-2 border-t border-slate-100 py-2"><span>{r[1]} <span className="text-slate-400">({r[2]})</span></span><b>{money(r)}</b></p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
