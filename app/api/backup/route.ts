import { db } from "@/lib/db";
import { deny } from "@/lib/guard";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const blocked = await deny(req, true);
  if (blocked) return blocked;
  const data = {
    exportedAt: new Date().toISOString(),
    settings: await db.setting.findMany(), stations: await db.station.findMany(), customers: await db.customer.findMany(),
    sessions: await db.session.findMany(), payments: await db.payment.findMany(), bookings: await db.booking.findMany(),
    expenses: await db.expense.findMany(), users: await db.user.findMany({ select: { id: true, username: true, role: true } }),
  };
  const day = new Date().toLocaleDateString("en-CA");
  return new Response(JSON.stringify(data, null, 1), {
    headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="gamezone-backup-${day}.json"` },
  });
}
