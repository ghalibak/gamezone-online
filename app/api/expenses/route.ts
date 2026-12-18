import { deny } from "@/lib/guard";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const blocked = await deny(req, true);
  if (blocked) return blocked;
  return Response.json(await db.expense.findMany({ orderBy: [{ date: "desc" }, { id: "desc" }] }));
}
export async function POST(req: Request) {
  const blocked = await deny(req, true);
  if (blocked) return blocked;
  const b = await req.json().catch(() => ({}));
  const category = String(b.category ?? "").trim().slice(0, 50);
  const description = String(b.description ?? "").trim().slice(0, 200);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date) || !category || !Number.isInteger(b.amountPaise) || b.amountPaise <= 0 || b.amountPaise > 1_000_000_000)
    return Response.json({ error: "Check the date, category and amount." }, { status: 400 });
  const data = { date: b.date, category, description, amountPaise: b.amountPaise };
  if (b.id) await db.expense.update({ where: { id: Number(b.id) }, data });
  else await db.expense.create({ data });
  return Response.json({ ok: true });
}
export async function DELETE(req: Request) {
  const blocked = await deny(req, true);
  if (blocked) return blocked;
  await db.expense.deleteMany({ where: { id: Number(new URL(req.url).searchParams.get("id")) } });
  return Response.json({ ok: true });
}
