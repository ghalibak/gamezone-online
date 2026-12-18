import { deny } from "@/lib/guard";
import { db } from "@/lib/db";
import { parseStation } from "@/lib/station";
type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const blocked = await deny(req, true);
  if (blocked) return blocked;
  const busy = await db.session.count({ where: { stationId: Number((await params).id), endedAt: null } });
  if (busy) return Response.json({ error: "End the active session before editing this station." }, { status: 409 });
  const data = parseStation(await req.json().catch(() => null));
  if (!data) return Response.json({ error: "Check the name and hourly rate." }, { status: 400 });
  try {
    return Response.json(await db.station.update({ where: { id: Number((await params).id) }, data }));
  } catch {
    return Response.json({ error: "Could not save. Is that name already used?" }, { status: 409 });
  }
}
export async function DELETE(req: Request, { params }: Ctx) {
  const blocked = await deny(req, false);
  if (blocked) return blocked;
  try {
    await db.station.delete({ where: { id: Number((await params).id) } });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Stations with sessions or bookings cannot be deleted." }, { status: 404 });
  }
}
