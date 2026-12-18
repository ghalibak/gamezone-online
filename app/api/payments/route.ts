import { deny } from "@/lib/guard";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const blocked = await deny(req, false);
  if (blocked) return blocked;
  return Response.json(await db.session.findMany({
    include: { customer: true, station: true, payments: true }, orderBy: { startedAt: "desc" },
  }));
}
export async function POST(req: Request) {
  const blocked = await deny(req, false);
  if (blocked) return blocked;
  const b = await req.json().catch(() => ({}));
  const { amountPaise, method } = b;
  if (!Number.isInteger(amountPaise) || amountPaise <= 0 || amountPaise > 100_000_000 || !["Cash", "UPI", "Card"].includes(method))
    return Response.json({ error: "Enter a valid amount and method." }, { status: 400 });
  try {
    await db.$transaction(async tx => {
      const s = await tx.session.findUniqueOrThrow({ where: { id: Number(b.sessionId) }, include: { payments: true } });
      const paid = s.payments.reduce((n, p) => n + p.amountPaise, 0);
      // Running sessions accept any advance; ended ones only up to the balance
      if (s.amountPaise !== null && amountPaise > s.amountPaise - paid) throw new Error("too much");
      await tx.payment.create({ data: { sessionId: s.id, amountPaise, method } });
    });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Payment not saved. It may be more than the balance." }, { status: 409 });
  }
}
