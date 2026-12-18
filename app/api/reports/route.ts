import { zonedMidnight } from "@/lib/time";
import { deny } from "@/lib/guard";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const blocked = await deny(req, true);
  if (blocked) return blocked;
  const q = new URL(req.url).searchParams;
  const from = q.get("from") ?? "", to = q.get("to") ?? "";
  const gte = zonedMidnight(from), lte = new Date(+zonedMidnight(to) + 864e5 - 1);
  if (isNaN(+gte) || isNaN(+lte)) return Response.json({ error: "Choose both dates." }, { status: 400 });
  const [payments, sessions, expenses] = await Promise.all([
    db.payment.findMany({ where: { createdAt: { gte, lte } } }),
    db.session.findMany({ where: { endedAt: { gte, lte } }, include: { station: true, customer: true } }),
    db.expense.findMany({ where: { date: { gte: from, lte: to } } }),
  ]);
  const held = await db.booking.findMany({ where: { advancePaise: { gt: 0 }, advanceAt: { gte, lte } } });
  const sum = (list: { amountPaise: number | null }[]) => list.reduce((n, x) => n + (x.amountPaise ?? 0), 0);
  const group = (section: string, key: (s: (typeof sessions)[number]) => string) =>
    [...new Set(sessions.map(key))].map(name => {
      const rows = sessions.filter(s => key(s) === name);
      return [section, name, rows.length, sum(rows) / 100];
    });
  const revenue = sum(payments) + held.reduce((n, h) => n + h.advancePaise, 0), spent = sum(expenses);
  return Response.json([
    ["Summary", "Collected", payments.length + held.length, revenue / 100],
    ["Summary", "Expenses", expenses.length, spent / 100],
    ["Summary", "Profit", "", (revenue - spent) / 100],
    ...group("Station", s => s.station.name),
    ...group("Customer", s => `${s.customer.name} (${s.customer.phone})`),
  ]);
}
