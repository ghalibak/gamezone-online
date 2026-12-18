import { deny } from "@/lib/guard";
import { ensureSeed } from "@/lib/seed";
import { db } from "@/lib/db";
import { parseStation } from "@/lib/station";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const blocked = await deny(req, false);
  if (blocked) return blocked;
  await ensureSeed();
  const [list, soon] = await Promise.all([
    db.station.findMany({ orderBy: { name: "asc" } }),
    db.booking.findMany({ where: { status: "Confirmed", startsAt: { lt: new Date(Date.now() + 3600_000) }, endsAt: { gt: new Date() } } }),
  ]);
  return Response.json(list.map(s => ({ ...s, reservedFor: soon.find(b => b.stationId === s.id)?.customerId ?? null })));
}
export async function POST(req: Request) {
  const blocked = await deny(req, true);
  if (blocked) return blocked;
  const data = parseStation(await req.json().catch(() => null));
  if (!data) return Response.json({ error: "Check the name and hourly rate." }, { status: 400 });
  try {
    return Response.json(await db.station.create({ data }), { status: 201 });
  } catch {
    return Response.json({ error: "Could not save. Is that name already used?" }, { status: 409 });
  }
}
