import StationIcon from "@/lib/StationIcon";
import { redirect } from "next/navigation";
import { TZ, ymd, zonedMidnight } from "@/lib/time";
import { currentUser } from "@/lib/guard";
import { db } from "@/lib/db";
import { inr } from "@/lib/billing";
export const dynamic = "force-dynamic";

const card = "bg-white rounded-xl border border-slate-200 shadow-sm p-4";

export default async function Dashboard() {
  if (!(await currentUser())) redirect("/login");
  const todayStart = zonedMidnight(ymd(new Date()));
  const days = Array.from({ length: 7 }, (_, i) => new Date(+todayStart - (6 - i) * 864e5));
  const [payments, recent, stations, active, customers] = await Promise.all([
    db.payment.findMany({ where: { createdAt: { gte: days[0] } } }),
    db.payment.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { session: { include: { customer: true, station: true } } } }),
    db.station.findMany({ orderBy: { name: "asc" } }),
    db.session.count({ where: { endedAt: null } }),
    db.customer.count(),
  ]);
  const held = await db.booking.findMany({ where: { advancePaise: { gt: 0 }, advanceAt: { gte: days[0] } } });
  payments.push(...held.map(h => ({ id: -h.id, sessionId: 0, amountPaise: h.advancePaise, method: h.advanceMethod, createdAt: h.advanceAt! })));
  const totals = days.map(d => payments.filter(p => ymd(p.createdAt) === ymd(d)).reduce((n, p) => n + p.amountPaise, 0));
  const max = Math.max(...totals, 1);
  const count = (status: string) => stations.filter(s => s.status === status).length;
  const stats = [
    ["Collected today", inr(totals[6])], ["Active sessions", active], ["Available stations", count("Available")],
    ["Occupied stations", count("Occupied")], ["Total customers", customers],
  ];

  return (
    <div className="max-w-5xl space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label} className={card}><p className="text-slate-500 text-sm">{label}</p><p className="text-xl font-bold">{value}</p></div>
        ))}
      </div>
      <section className={card}>
        <h2 className="font-bold mb-3">Collections, last 7 days</h2>
        <div className="flex gap-2">
          {days.map((d, i) => (
            <div key={i} className="flex-1 text-center text-xs">
              <div className="h-32 flex items-end"><div className="w-full rounded-t bg-[#635BDB]" style={{ height: `${(totals[i] / max) * 100}%` }} /></div>
              <p>{d.toLocaleDateString("en-IN", { weekday: "short", timeZone: TZ })}</p>
              <p className="hidden text-slate-500 sm:block">{inr(totals[i])}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <section className={card}>
          <h2 className="font-bold mb-2">Recent payments</h2>
          {!recent.length && <p className="text-slate-500">No payments yet.</p>}
          {recent.map(p => (
            <p key={p.id} className="flex justify-between gap-2 py-1"><span>{p.session.customer.name}, {p.session.station.name}, {p.method}</span><b>{inr(p.amountPaise)}</b></p>
          ))}
        </section>
        <section className={card}>
          <h2 className="font-bold mb-2">Stations</h2>
          {!stations.length && <p className="text-slate-500">No stations yet.</p>}
          {stations.map(s => <p key={s.id} className="flex items-center gap-3 py-1"><StationIcon category={s.category} /><span className="flex-1">{s.name}</span><span className="text-slate-500">{s.status}</span></p>)}
        </section>
      </div>
    </div>
  );
}
