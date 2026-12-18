import StationIcon from "@/lib/StationIcon";
import { redirect } from "next/navigation";
import { TZ, ymd, zonedMidnight } from "@/lib/time";
import { currentUser } from "@/lib/guard";
import { db } from "@/lib/db";
import { inr } from "@/lib/billing";
import { Activity, ArrowUpRight, Clock3, Gamepad2, IndianRupee, MonitorPlay, Users, Wallet } from "lucide-react";

export const dynamic = "force-dynamic";

// Short rupee label for narrow screens (e.g. ₹950, ₹9.5k, ₹12k, ₹1.2L, ₹2.5Cr)
function inrShort(paise: number) {
  const r = paise / 100;
  const fmt = (n: number, unit: string) => `₹${n >= 10 ? Math.round(n) : Math.round(n * 10) / 10}${unit}`;
  if (r >= 1e7) return fmt(r / 1e7, "Cr");
  if (r >= 1e5) return fmt(r / 1e5, "L");
  if (r >= 1e3) return fmt(r / 1e3, "k");
  return `₹${Math.round(r)}`;
}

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
  const collected = totals[6];
  const stats = [
    { label: "Collected today", value: inr(collected), note: "Today's revenue", icon: IndianRupee, accent: "violet" },
    { label: "Active sessions", value: active, note: "Currently in play", icon: Activity, accent: "cyan" },
    { label: "Available stations", value: count("Available"), note: `of ${stations.length} total stations`, icon: MonitorPlay, accent: "green" },
    { label: "Occupied stations", value: count("Occupied"), note: "Currently in use", icon: Gamepad2, accent: "orange" },
    { label: "Total customers", value: customers, note: "Registered players", icon: Users, accent: "pink" },
  ];
  const dateLabel = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: TZ });

  return (
    <div className="dash-page">
      <div className="dash-heading">
        <div>
          <div className="dash-eyebrow"><span className="dash-live-dot" /> CONTROL CENTER</div>
          <h1>Dashboard</h1>
          <p className="dash-subtitle">Your gaming floor at a glance. Make every session count.</p>
        </div>
        <div className="dash-date"><span className="dash-date-icon"><Clock3 size={16} /></span><span>{dateLabel}</span></div>
      </div>

      <section className="dash-stats" aria-label="Business overview">
        {stats.map(({ label, value, note, icon: Icon, accent }, index) => (
          <article key={label} className={`dash-stat dash-stat-${accent} ${index === 0 ? "dash-stat-featured" : ""}`}>
            <div className="dash-stat-top"><span>{label}</span><span className="dash-stat-icon"><Icon size={18} /></span></div>
            <div className="dash-stat-value">{value}</div>
            <div className="dash-stat-note">{note}</div>
          </article>
        ))}
      </section>

      <section className="dash-panel dash-chart-panel">
        <div className="dash-panel-heading">
          <div><div className="dash-kicker">REVENUE OVERVIEW</div><h2>Collections</h2><p>Performance across the last 7 days</p></div>
          <div className="dash-period"><span className="dash-period-dot" /> Last 7 days</div>
        </div>
        <div className="dash-chart" role="img" aria-label={`Collections for the last 7 days: ${days.map((d, i) => `${d.toLocaleDateString("en-IN", { weekday: "short", timeZone: TZ })} ${inr(totals[i])}`).join(", ")}`}>
          {days.map((d, i) => {
            const height = totals[i] > 0 ? Math.max(8, (totals[i] / max) * 100) : 3;
            return (
              <div key={i} className={`dash-chart-day ${i === 6 ? "is-today" : ""}`} title={`${d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", timeZone: TZ })}: ${inr(totals[i])}`}>
                <div className="dash-chart-track">
                  <div className="dash-chart-bar" style={{ height: `${height}%` }} />
                </div>
                <span className="dash-chart-value dash-v-full">{inr(totals[i])}</span>
                <span className="dash-chart-value dash-v-short" aria-hidden>{inrShort(totals[i])}</span>
                <span className="dash-chart-label">{d.toLocaleDateString("en-IN", { weekday: "short", timeZone: TZ })}</span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="dash-lower-grid">
        <section className="dash-panel dash-payments-panel">
          <div className="dash-panel-heading dash-panel-heading-compact">
            <div><div className="dash-kicker">LATEST ACTIVITY</div><h2>Recent payments</h2></div>
            <span className="dash-heading-icon"><Wallet size={18} /></span>
          </div>
          {!recent.length ? (
            <div className="dash-empty"><span><Wallet size={22} /></span><p>No payments yet</p><small>Completed transactions will appear here.</small></div>
          ) : (
            <div className="dash-payment-list">
              {recent.map(p => (
                <div key={p.id} className="dash-payment-row">
                  <span className="dash-payment-icon"><IndianRupee size={17} /></span>
                  <div className="dash-payment-info"><b>{p.session.customer.name}</b><span>{p.session.station.name} <i>·</i> {p.method}</span></div>
                  <div className="dash-payment-amount">{inr(p.amountPaise)}<small>Paid</small></div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dash-panel dash-stations-panel">
          <div className="dash-panel-heading dash-panel-heading-compact">
            <div><div className="dash-kicker">FLOOR STATUS</div><h2>Gaming stations <span className="dash-count">{stations.length}</span></h2></div>
            <span className="dash-heading-icon"><Gamepad2 size={18} /></span>
          </div>
          <div className="dash-station-list">
            {!stations.length && <div className="dash-empty"><span><Gamepad2 size={22} /></span><p>No stations added</p><small>Add stations to see floor status.</small></div>}
            {stations.map(s => (
              <div key={s.id} className="dash-station-row">
                <StationIcon category={s.category} />
                <div className="dash-station-info"><b>{s.name}</b><span>{s.category}</span></div>
                <span className={`dash-status status-${s.status.toLowerCase()}`}><i />{s.status}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="dash-footer-note"><span><ArrowUpRight size={14} /></span> GAMEZONE MANAGEMENT SUITE <i /> LIVE BUSINESS OVERVIEW</div>
    </div>
  );
}
