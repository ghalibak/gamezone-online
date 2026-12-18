import { deny } from "@/lib/guard";
import { db } from "@/lib/db";
import { charge } from "@/lib/billing";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const blocked = await deny(req, false);
  if (blocked) return blocked;
  return Response.json(await db.session.findMany({
    where: { endedAt: null }, include: { customer: true, station: true }, orderBy: { startedAt: "asc" },
  }));
}
export async function POST(req: Request) {
  const blocked = await deny(req, false);
  if (blocked) return blocked;
  const b = await req.json().catch(() => ({}));
  try {
    await db.$transaction(async tx => {
      if (b.action === "start") {
        const stationId = Number(b.stationId);
        const booked = await tx.booking.findFirst({ where: { stationId, status: "Confirmed", startsAt: { lt: new Date(Date.now() + 3600_000) }, endsAt: { gt: new Date() } }, orderBy: { startsAt: "asc" } });
        if (booked && booked.customerId !== Number(b.customerId)) throw new Error("booked");
        if (booked) await tx.booking.update({ where: { id: booked.id }, data: { status: "Completed" } });
        const taken = await tx.station.updateMany({ where: { id: stationId, status: "Available" }, data: { status: "Occupied" } });
        if (!taken.count) throw new Error("busy");
        const st = await tx.station.findUniqueOrThrow({ where: { id: stationId } });
        const session = await tx.session.create({ data: { stationId, customerId: Number(b.customerId), ratePaise: st.ratePaise } });
        // Move the booking advance onto this session, keeping the date it was collected
        if (booked?.advancePaise) {
          await tx.payment.create({ data: { sessionId: session.id, amountPaise: booked.advancePaise, method: booked.advanceMethod, createdAt: booked.advanceAt ?? new Date() } });
          await tx.booking.update({ where: { id: booked.id }, data: { advancePaise: 0, advanceAt: null } });
        }
        return;
      }
      const s = await tx.session.findFirstOrThrow({ where: { id: Number(b.id), endedAt: null } });
      const now = new Date();
      const paused = s.pausedMs + (s.pausedAt ? +now - +s.pausedAt : 0);
      if (b.action === "pause" && !s.pausedAt) await tx.session.update({ where: { id: s.id }, data: { pausedAt: now } });
      if (b.action === "resume" && s.pausedAt) await tx.session.update({ where: { id: s.id }, data: { pausedAt: null, pausedMs: paused } });
      if (b.action === "end") {
        await tx.session.update({ where: { id: s.id }, data: { endedAt: now, pausedAt: null, pausedMs: paused, amountPaise: charge(s, +now) } });
        await tx.station.update({ where: { id: s.stationId }, data: { status: "Available" } });
      }
    });
    return Response.json({ ok: true });
  } catch (e) {
    const error = e instanceof Error && e.message === "booked" ? "This station is booked now or within the next hour. Choose another station." : "Action failed. Refresh and try again.";
    return Response.json({ error }, { status: 409 });
  }
}
