"use client";
import { useState } from "react";
import { Users } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { inr } from "@/lib/billing";
import { Avatar, Empty, PageHeader } from "@/lib/ui";

const blank = { id: 0, name: "", phone: "", email: "", notes: "" };

export default function Customers() {
  const { data, error, send } = useApi<any>("/api/customers");
  const [form, setForm] = useState(blank);
  const [search, setSearch] = useState("");
  const shown = data.filter(c => (c.name + c.phone).toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="max-w-5xl space-y-4">
      <PageHeader title="Customers" subtitle={`${data.length} registered`}>
        <input className="field" placeholder="Search name or phone" aria-label="Search customers" value={search} onChange={e => setSearch(e.target.value)} />
      </PageHeader>
      <form className="flex flex-wrap gap-2" onSubmit={async e => { e.preventDefault(); if (await send("POST", form)) setForm(blank); }}>
        {(["name", "phone", "email", "notes"] as const).map(k => (
          <input key={k} className="field capitalize" placeholder={k} aria-label={k} type={k === "email" ? "email" : "text"}
            required={k === "name" || k === "phone"} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />
        ))}
        <button className="btn">{form.id ? "Save changes" : "Add customer"}</button>
        {form.id > 0 && <button type="button" onClick={() => setForm(blank)}>Cancel</button>}
      </form>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {!shown.length && <Empty icon={Users} text="No customers found." />}
      <div className="grid gap-4 md:grid-cols-2">
        {shown.map(c => {
          const done = c.sessions.filter((s: any) => s.endedAt);
          return (
            <details key={c.id} className="bg-white rounded-xl border p-4">
              <summary className="flex items-center gap-3 cursor-pointer list-none">
                <Avatar name={c.name} />
                <p className="min-w-0 flex-1 break-words"><b>{c.name}</b><br /><span className="text-sm text-slate-500">{c.phone}</span></p>
                <p className="text-right"><b>{inr(done.reduce((n: number, s: any) => n + s.amountPaise, 0))}</b><br /><span className="text-sm text-slate-500">{done.length} visits</span></p>
              </summary>
              <div className="mt-3 space-y-1 border-t pt-3 text-sm">
                {(c.email || c.notes) && <p className="text-slate-500">{c.email} {c.notes}</p>}
                {done.map((s: any) => <p key={s.id} className="flex justify-between gap-3"><span>{new Date(s.startedAt).toLocaleString("en-IN")}, {s.station.name}</span><b>{inr(s.amountPaise)}</b></p>)}
                {!done.length && <p className="text-slate-500">No visits yet.</p>}
                <div className="flex gap-2 pt-2">
                  <button className="field" onClick={() => setForm(c)}>Edit</button>
                  <button className="field" onClick={() => confirm(`Delete ${c.name}?`) && send("DELETE", undefined, `?id=${c.id}`)}>Delete</button>
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
