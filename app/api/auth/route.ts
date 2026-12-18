import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { hash, verify } from "@/lib/password";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ firstRun: (await db.user.count()) === 0 });
}
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const username = String(b.username ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");
  if (await db.loginAttempt.count({ where: { username, createdAt: { gt: new Date(Date.now() - 15 * 60_000) } } }) >= 8)
    return Response.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  let user = await db.user.findUnique({ where: { username } });
  if ((await db.user.count()) === 0) {
    if (!process.env.SETUP_CODE || b.setupCode !== process.env.SETUP_CODE)
      return Response.json({ error: "The setup code is wrong." }, { status: 403 });
    if (!username || password.length < 8) return Response.json({ error: "Use a username and at least 8 characters." }, { status: 400 });
    user = await db.user.create({ data: { username, password: hash(password), role: "Admin" } });
  } else if (!user || !verify(password, user.password)) {
    await db.loginAttempt.create({ data: { username } });
    await new Promise(r => setTimeout(r, 1000));
    return Response.json({ error: "Wrong username or password." }, { status: 401 });
  }
  await db.login.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db.loginAttempt.deleteMany({ where: { OR: [{ username }, { createdAt: { lt: new Date(Date.now() - 86_400_000) } }] } });
  const token = randomBytes(32).toString("hex");
  await db.login.create({ data: { token, userId: user.id, expiresAt: new Date(Date.now() + 12 * 3600_000) } });
  (await cookies()).set("token", token, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 12 * 3600 });
  return Response.json({ ok: true });
}
export async function DELETE() {
  const jar = await cookies();
  await db.login.deleteMany({ where: { token: jar.get("token")?.value ?? "" } });
  jar.delete("token");
  return Response.json({ ok: true });
}

export async function PUT(req: Request) {
  const login = await db.login.findUnique({ where: { token: (await cookies()).get("token")?.value ?? "" }, include: { user: true } });
  if (!login || login.expiresAt < new Date()) return Response.json({ error: "Please log in again." }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!verify(String(b.current ?? ""), login.user.password) || String(b.next ?? "").length < 8)
    return Response.json({ error: "Current password is wrong, or the new one is under 8 characters." }, { status: 400 });
  await db.user.update({ where: { id: login.userId }, data: { password: hash(String(b.next)) } });
  await db.login.deleteMany({ where: { userId: login.userId, token: { not: login.token } } });
  return Response.json({ ok: true });
}
