"use client";
import { useEffect, useState } from "react";
import { useApi } from "@/lib/useApi";
import { activeMs, charge, inr } from "@/lib/billing";
import StationIcon from "@/lib/StationIcon";
import type { Station } from "@/lib/station";

export default function Sessions() {
  const sessions = useApi<any>("/api/sessions");
  const stations = useApi<Station>("/api/stations");
  const customers = useApi<any>("/api/customers");
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  async function act(body: object) {
    await sessions.send("POST", body, "", "Session updated");
    await stations.send("GET");
  }
  const clock = (ms: number) => {
    const s = Math.floor(ms / 1000);
    return [s / 3600, (s / 60) % 60, s % 60].map(n => String(Math.floor(n)).padStart(2, "0")).join(":");
  };

  return (
    <div className="max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="flex-1 text-2xl font-bold">Live sessions</h1>
        <span className="text-slate-500">{sessions.data.length} playing</span>
        <a href="/customers" className="btn">Add new customer</a>
      </div>
      {sessions.error && <p role="alert" className="text-red-600">{sessions.error}</p>}
      {!stations.data.length && <p className="text-slate-500">No stations yet. Add them under Gaming stations.</p>}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stations.data.map(st => {
          const s = sessions.data.find(x => x.stationId === st.id);
          const state = s ? (s.pausedAt ? "Paused" : "Playing") : st.status === "Available" && st.reservedFor ? "Reserved" : st.status;
          const tone = state === "Available" ? "bg-emerald-100 text-emerald-800" : state === "Playing" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800";
          return (
            <li key={st.id} className="bg-white rounded-xl border p-4 space-y-3">
              <div className="flex items-center gap-3">
                <StationIcon category={st.category} />
                <p className="flex-1"><b>{st.name}</b><br /><span className="text-sm text-slate-500">{inr(st.ratePaise)}/hr</span></p>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${tone}`}>{state}</span>
              </div>
              {s ? (
                <>
                  <p className="text-slate-500">{s.customer.name}</p>
                  <p className="flex justify-between items-end"><span className="text-3xl font-bold tabular-nums">{clock(activeMs(s, now))}</span><b className="text-lg">{inr(charge(s, now))}</b></p>
                  <div className="flex gap-2">
                    <button className="field flex-1" onClick={() => act({ action: s.pausedAt ? "resume" : "pause", id: s.id })}>{s.pausedAt ? "Resume" : "Pause"}</button>
                    <button className="btn flex-1" onClick={() => confirm(`End ${st.name}? Total about ${inr(charge(s))}`) && act({ action: "end", id: s.id })}>End session</button>
                  </div>
                </>
              ) : st.status === "Available" ? (
                <form className="!p-0 !border-0 !shadow-none space-y-2" onSubmit={e => { e.preventDefault(); act({ action: "start", stationId: st.id, customerId: picked[st.id] }); setPicked({ ...picked, [st.id]: "" }); }}>
                  <select className="field w-full" required aria-label={`Customer for ${st.name}`} value={picked[st.id] ?? (st.reservedFor ? String(st.reservedFor) : "")} onChange={e => setPicked({ ...picked, [st.id]: e.target.value })}>
                    <option value="">Choose customer</option>
                    {customers.data.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
                  </select>
                  {st.reservedFor && <p className="text-sm text-amber-700">Booked soon. Only the booked customer can start it.</p>}
                  <button className="btn w-full">Start session</button>
                </form>
              ) : <p className="text-slate-500">Not available to start.</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
