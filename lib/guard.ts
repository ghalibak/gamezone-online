import { cookies } from "next/headers";
import { db } from "./db";

export async function currentUser() {
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;
  const login = await db.login.findUnique({ where: { token }, include: { user: true } });
  return login && login.expiresAt > new Date() ? login.user : null;
}
// Returns a response when the request must be blocked, otherwise null
export async function deny(req: Request, adminOnly = false): Promise<Response | null> {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Please log in again." }, { status: 401 });
  if ((adminOnly || req.method === "DELETE") && user.role !== "Admin")
    return Response.json({ error: "Only an Admin can do this." }, { status: 403 });
  return null;
}
