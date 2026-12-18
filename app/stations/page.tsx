"use client";
import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "@/lib/toast";
import StationIcon from "@/lib/StationIcon";
import { CATEGORIES, STATUSES, Station } from "@/lib/station";

const blank = { id: 0, name: "", category: CATEGORIES[0], status: STATUSES[0], rate: "" };

export default function Stations() {
  const [list, setList] = useState<Station[] | null>(null);
  const [form, setForm] = useState(blank);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const r = await fetch("/api/stations").catch(() => null);
    if (r?.ok) setList(await r.json());
    else setError("Could not load stations. Check that the database is set up.");
  }
  useEffect(() => { load(); }, []);

  async function send(url: string, method: string, body?: object) {
    const r = await fetch(url, { method, body: body && JSON.stringify(body) });
    if (!r.ok) return setError((await r.json().catch(() => ({}))).error ?? "Something went wrong.");
    setError(""); setForm(blank); load(); toast(method === "DELETE" ? "Deleted" : "Saved");
  }
  function save(e: React.FormEvent) {
    e.preventDefault();
    const { id, rate, ...rest } = form;
    send(id ? `/api/stations/${id}` : "/api/stations", id ? "PUT" : "POST",
      { ...rest, ratePaise: Math.round(Number(rate) * 100) });
  }
  const shown = list?.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) && (!filter || s.status === filter));
  const select = (key: "category" | "status", options: string[]) => (
    <select className="field" aria-label={key} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}>
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  );

  return (
    <div className="max-w-5xl space-y-4">
      <h1 className="text-2xl font-bold">Gaming stations</h1>
      <form onSubmit={save} className="flex flex-wrap gap-2">
        <input className="field" placeholder="Station name" required maxLength={50} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        {select("category", CATEGORIES)}
        <input className="field w-36" type="number" min="1" step="0.01" required placeholder="₹ per hour" value={form.rate} onChange={e => setForm({ ...form, rate: e.target.value })} />
        {select("status", STATUSES)}
        <button className="btn">{form.id ? "Save changes" : "Add station"}</button>
        {form.id > 0 && <button type="button" onClick={() => setForm(blank)}>Cancel</button>}
      </form>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <input className="field" placeholder="Search stations" value={search} onChange={e => setSearch(e.target.value)} />
        <select className="field" aria-label="Filter by status" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      {!shown ? <p>Loading…</p> : !shown.length ? <p className="text-slate-500">No stations found. Add one above.</p> : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map(s => (
            <li key={s.id} className="bg-white rounded-xl border p-4 space-y-3">
              <div className="flex items-center gap-3">
                <StationIcon category={s.category} />
                <p className="flex-1"><b>{s.name}</b><br /><span className="text-sm text-slate-500">{s.category}</span></p>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${s.status === "Available" ? "bg-emerald-100 text-emerald-800" : s.status === "Occupied" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>{s.status === "Available" && s.reservedFor ? "Reserved" : s.status}</span>
              </div>
              <div className="flex items-center gap-3">
                <b className="flex-1 text-lg">{(s.ratePaise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" })}/hr</b>
                <button aria-label={`Edit ${s.name}`} onClick={() => setForm({ ...s, rate: String(s.ratePaise / 100) })}><Pencil size={18} /></button>
                <button aria-label={`Delete ${s.name}`} onClick={() => confirm(`Delete ${s.name}?`) && send(`/api/stations/${s.id}`, "DELETE")}><Trash2 size={18} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
