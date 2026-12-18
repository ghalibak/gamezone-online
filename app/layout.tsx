import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { currentUser } from "@/lib/guard";
import Nav from "@/lib/Nav";
import AuthRedirect from "@/lib/AuthRedirect";

export const metadata = { title: "GAMEZONE CRM" };
export const dynamic = "force-dynamic";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  return (
    <html lang="en">
      <body className="md:flex min-h-screen" style={user ? undefined : { background: "linear-gradient(135deg,#0b1030 0%,#1e1b4b 45%,#4c1d95 100%)" }}>
        {user ? <Nav admin={user.role === "Admin"} user={user.username} /> : <AuthRedirect />}
        <main className={`flex-1 min-w-0 p-4 md:p-8 ${user ? "" : "grid place-items-center"}`}>{children}</main>
      </body>
    </html>
  );
}
