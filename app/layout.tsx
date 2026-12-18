import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { currentUser } from "@/lib/guard";
import { TZ } from "@/lib/time";
import Nav from "@/lib/Nav";
import AuthRedirect from "@/lib/AuthRedirect";
import ToastHost from "@/lib/toast";

export const metadata = { title: "GAMEZONE CRM" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };
export const dynamic = "force-dynamic";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const today = new Date().toLocaleDateString("en-IN", { dateStyle: "full", timeZone: TZ });
  return (
    <html lang="en">
      <body className="min-h-screen lg:flex" style={user ? undefined : { background: "linear-gradient(135deg,#0b1030 0%,#1e1b4b 45%,#4c1d95 100%)" }}>
        {user ? <Nav admin={user.role === "Admin"} user={user.username} /> : <AuthRedirect />}
        <main className={`min-w-0 flex-1 p-4 sm:p-6 lg:p-8 ${user ? "" : "grid min-h-[100svh] place-items-center"}`}>
          {user && (
            <div className="mx-auto mb-5 hidden max-w-6xl items-center justify-end gap-3 text-sm text-slate-500 lg:flex">
              <span>{today}</span>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#7b6ff0] to-[#4a3fbd] font-bold text-white">{user.username[0]?.toUpperCase()}</span>
            </div>
          )}
          {children}
        </main>
        <ToastHost />
      </body>
    </html>
  );
}
