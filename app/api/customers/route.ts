import { deny } from "@/lib/guard";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
const fail = (error: string) => Response.json({ error }, { status: 400 });

export async function GET(req: Request) {
  const blocked = await deny(req, false);
  if (blocked) return blocked;
  return Response.json(await db.customer.findMany({
    orderBy: { name: "asc" },
    include: { sessions: { include: { station: true }, orderBy: { startedAt: "desc" } } },
  }));
}
export async function POST(req: Request) {
  const blocked = await deny(req, false);
  if (blocked) return blocked;
  const b = await req.json().catch(() => ({}));
  const t = (v: unknown) => String(v ?? "").trim().slice(0, 200);
  const data = { name: t(b.name), phone: t(b.phone), email: t(b.email), notes: t(b.notes) };
  if (!data.name || !data.phone) return fail("Name and phone are required.");
  try {
    if (b.id) await db.customer.update({ where: { id: Number(b.id) }, data });
    else await db.customer.create({ data });
    return Response.json({ ok: true });
  } catch { return fail("Could not save. Is that phone number already used?"); }
}
export async function DELETE(req: Request) {
  const blocked = await deny(req, false);
  if (blocked) return blocked;
  try {
    await db.customer.delete({ where: { id: Number(new URL(req.url).searchParams.get("id")) } });
    return Response.json({ ok: true });
  } catch { return fail("Customers with sessions or bookings cannot be deleted."); }
}
