"use client";
import { useState } from "react";
import { useApi } from "@/lib/useApi";
import { CalendarDays } from "lucide-react";
import StationIcon from "@/lib/StationIcon";
import { Badge, Empty, PageHeader } from "@/lib/ui";
import type { Station } from "@/lib/station";

function Advance({ b, send }: { b: any; send: (m: string, body: object) => Promise<boolean> }) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Cash");
  if (b.advancePaise > 0) return (
    <span>Advance ₹{(b.advancePaise / 100).toFixed(2)} ({b.advanceMethod}){" "}
      <button className="field" onClick={() => confirm("Mark this advance as refunded?") && send("POST", { id: b.id, refund: true })}>Refund</button>
    </span>
  );
  if (b.status !== "Confirmed") return null;
  return (
    <span className="flex w-full flex-wrap gap-2 sm:w-auto">
      <input className="field w-28" type="number" min="1" step="0.01" aria-label="Advance amount" placeholder="Advance ₹" value={amount} onChange={e => setAmount(e.target.value)} />
      <select className="field" aria-label="Advance method" value={method} onChange={e => setMethod(e.target.value)}><option>Cash</option><option>UPI</option><option>Card</option></select>
      <button className="field" disabled={!Number(amount)} onClick={() => send("POST", { id: b.id, advance: Math.round(Number(amount) * 100), method })}>Take advance</button>
    </span>
  );
}

const blank = { id: 0, customerId: "", stationId: "", startsAt: "", minutes: "60" };
const local = (iso: string) => new Date(+new Date(iso) - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function Bookings() {
  const bookings = useApi<any>("/api/bookings");
  const stations = useApi<Station>("/api/stations");
  const customers = useApi<any>("/api/customers");
  const [f, setF] = useState(blank);
  const bind = (k: keyof typeof blank) => ({
    className: "field", required: true, "aria-label": k, value: f[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value }),
  });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (await bookings.send("POST", { ...f, startsAt: new Date(f.startsAt).toISOString() })) setF(blank);
  }

  return (
    <div className="max-w-5xl space-y-4">
      <PageHeader title="Bookings" subtitle="Reserve stations and take advances" />
      <form onSubmit={save} className="flex flex-wrap items-center gap-2">
        <select {...bind("customerId")}>
          <option value="">Choose customer</option>
          {customers.data.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
        </select>
        <select {...bind("stationId")}>
          <option value="">Choose station</option>
          {stations.data.filter(s => s.status !== "Maintenance").map(s => <option key={s.id} value={s.id}>{s.name} ({s.category})</option>)}
        </select>
        <input type="datetime-local" {...bind("startsAt")} />
        <label><input type="number" min="15" max="720" {...bind("minutes")} className="field w-24" /> minutes</label>
        <button className="btn">{f.id ? "Save changes" : "Add booking"}</button>
        {f.id > 0 && <button type="button" onClick={() => setF(blank)}>Cancel edit</button>}
      </form>
      {bookings.error && <p role="alert" className="text-red-600">{bookings.error}</p>}
      {!bookings.data.length && <Empty icon={CalendarDays} text="No bookings yet." />}
      {bookings.data.map(b => (
        <div key={b.id} className="flex flex-wrap items-center gap-3 bg-white rounded-xl border border-slate-200 p-4">
          <StationIcon category={b.station.category} />
          <p className="min-w-0 flex-1"><b>{b.station.name}</b>, {b.customer.name}<br /><span className="text-sm text-slate-500">{new Date(b.startsAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} for {(+new Date(b.endsAt) - +new Date(b.startsAt)) / 60000} min</span></p>
          <Badge tone={b.status === "Confirmed" ? "violet" : b.status === "Completed" ? "green" : "slate"}>{b.status}</Badge>
          <Advance b={b} send={bookings.send} />
          {b.status === "Confirmed" && <>
            <button className="field" onClick={() => setF({ id: b.id, customerId: String(b.customerId), stationId: String(b.stationId), startsAt: local(b.startsAt), minutes: String((+new Date(b.endsAt) - +new Date(b.startsAt)) / 60000) })}>Edit</button>
            <button className="field" onClick={() => bookings.send("POST", { id: b.id, status: "Completed" })}>Complete</button>
            <button className="field" onClick={() => confirm("Cancel this booking?") && bookings.send("POST", { id: b.id, status: "Cancelled" })}>Cancel booking</button>
          </>}
        </div>
      ))}
    </div>
  );
}
