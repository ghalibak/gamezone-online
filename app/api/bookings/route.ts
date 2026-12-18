import { deny } from "@/lib/guard";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
const fail = (error: string) => Response.json({ error }, { status: 400 });

export async function GET(req: Request) {
  const blocked = await deny(req, false);
  if (blocked) return blocked;
  return Response.json(await db.booking.findMany({ include: { customer: true, station: true }, orderBy: { startsAt: "desc" } }));
}
export async function POST(req: Request) {
  const blocked = await deny(req, false);
  if (blocked) return blocked;
  const b = await req.json().catch(() => ({}));
  if (b.refund) {
    await db.booking.updateMany({ where: { id: Number(b.id) }, data: { advancePaise: 0, advanceAt: null } });
    return Response.json({ ok: true });
  }
  if (b.advance !== undefined) {
    if (!Number.isInteger(b.advance) || b.advance <= 0 || b.advance > 100_000_000 || !["Cash", "UPI", "Card"].includes(b.method))
      return fail("Enter a valid advance amount.");
    const done = await db.booking.updateMany({ where: { id: Number(b.id), status: "Confirmed", advancePaise: 0 }, data: { advancePaise: b.advance, advanceMethod: b.method, advanceAt: new Date() } });
    return done.count ? Response.json({ ok: true }) : fail("Advance could not be added.");
  }
  if (b.status) {
    if (!["Completed", "Cancelled"].includes(b.status)) return fail("Unknown status.");
    await db.booking.updateMany({ where: { id: Number(b.id), status: "Confirmed" }, data: { status: b.status } });
    return Response.json({ ok: true });
  }
  const startsAt = new Date(b.startsAt);
  const minutes = Number(b.minutes);
  if (isNaN(+startsAt) || +startsAt < Date.now() - 300_000 || !Number.isInteger(minutes) || minutes < 15 || minutes > 720)
    return fail("Choose a future time and 15 to 720 minutes.");
  const endsAt = new Date(+startsAt + minutes * 60000);
  const data = { customerId: Number(b.customerId), stationId: Number(b.stationId), startsAt, endsAt };
  try {
    await db.$transaction(async tx => {
      const clash = await tx.booking.findFirst({ where: {
        stationId: data.stationId, status: "Confirmed", id: { not: Number(b.id) || 0 },
        startsAt: { lt: endsAt }, endsAt: { gt: startsAt },
      } });
      if (clash) throw new Error("clash");
      if (b.id) await tx.booking.update({ where: { id: Number(b.id), status: "Confirmed" }, data });
      else await tx.booking.create({ data });
    });
    return Response.json({ ok: true });
  } catch (e) {
    return fail(e instanceof Error && e.message === "clash" ? "That station is already booked for this time." : "Booking not saved.");
  }
}
