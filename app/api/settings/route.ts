import { deny } from "@/lib/guard";
import { db } from "@/lib/db";
import { hash } from "@/lib/password";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const blocked = await deny(req, true);
  if (blocked) return blocked;
  const cafe = await db.setting.upsert({ where: { id: 1 }, update: {}, create: {} });
  const users = await db.user.findMany({ select: { id: true, username: true, role: true } });
  return Response.json([{ cafe, users }]);
}
export async function POST(req: Request) {
  const blocked = await deny(req, true);
  if (blocked) return blocked;
  const b = await req.json().catch(() => ({}));
  const t = (v: unknown) => String(v ?? "").trim().slice(0, 200);
  if (b.resetId !== undefined) {
    if (String(b.password).length < 8) return Response.json({ error: "Password needs at least 8 characters." }, { status: 400 });
    const done = await db.user.updateMany({ where: { id: Number(b.resetId), role: "Staff" }, data: { password: hash(String(b.password)) } });
    await db.login.deleteMany({ where: { userId: Number(b.resetId) } });
    return done.count ? Response.json({ ok: true }) : Response.json({ error: "Staff account not found." }, { status: 404 });
  }
  if (b.username !== undefined) {
    const username = t(b.username).toLowerCase();
    if (!username || String(b.password).length < 8 || !["Admin", "Staff"].includes(b.role))
      return Response.json({ error: "Password needs at least 8 characters." }, { status: 400 });
    try { await db.user.create({ data: { username, role: b.role, password: hash(String(b.password)) } }); }
    catch { return Response.json({ error: "That username already exists." }, { status: 409 }); }
  } else {
    const data = { name: t(b.name) || "GAMEZONE", address: t(b.address), phone: t(b.phone) };
    await db.setting.upsert({ where: { id: 1 }, update: data, create: data });
  }
  return Response.json({ ok: true });
}
export async function DELETE(req: Request) {
  const blocked = await deny(req, true);
  if (blocked) return blocked;
  // Admin accounts are kept so nobody can be locked out
  await db.user.deleteMany({ where: { id: Number(new URL(req.url).searchParams.get("id")), role: "Staff" } });
  return Response.json({ ok: true });
}
