"use client";
import { useEffect, useState } from "react";
import { User, Lock, KeyRound, Eye, EyeOff, Timer, Wallet, CalendarDays } from "lucide-react";
import Logo from "@/lib/Logo";

export default function Login() {
  const [first, setFirst] = useState(false);
  const [f, setF] = useState({ username: "", password: "", setupCode: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { fetch("/api/auth").then(r => r.json()).then(d => setFirst(d.firstRun)).catch(() => {}); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    const r = await fetch("/api/auth", { method: "POST", body: JSON.stringify(f) }).catch(() => null);
    if (r?.ok) { location.href = "/"; return; }
    setError((await r?.json().catch(() => null))?.error ?? "Login failed. Check your connection and try again.");
    setBusy(false);
  }
  const input = "field w-full !pl-11 !py-3";
  const icon = "pointer-events-none absolute left-4 top-3.5 text-slate-400";
  return (
    <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-[0_30px_80px_rgba(0,0,0,.5)] md:grid-cols-2">
      <div className="relative flex flex-col justify-between gap-8 overflow-hidden bg-gradient-to-br from-[#312e81] via-[#4c1d95] to-[#7c3aed] p-6 text-white md:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center gap-3">
          <Logo size={52} />
          <div><p className="text-xl font-extrabold tracking-widest">GAMEZONE</p><p className="text-sm text-white/70">Cafe management</p></div>
        </div>
        <div className="relative hidden space-y-5 md:block">
          <h2 className="text-3xl font-extrabold leading-tight">Run your gaming cafe, effortlessly.</h2>
          {[[Timer, "Live session timers and billing"], [CalendarDays, "Bookings without clashes"], [Wallet, "Payments, receipts and reports"]].map(([Icon, text]: any) => (
            <p key={text} className="flex items-center gap-3 text-white/85"><Icon size={20} /> {text}</p>
          ))}
        </div>
        <p className="relative hidden text-sm text-white/60 md:block">Secure access from any device.</p>
      </div>
      <form onSubmit={submit} data-plain className="space-y-4 self-center !p-6 sm:!p-8 md:!p-12">
        <div>
          <h1 className="!text-2xl sm:!text-3xl">{first ? "Create Admin account" : "Welcome back"}</h1>
          <p className="mt-1 text-slate-500">{first ? "Choose the username and password you will use to log in." : "Log in to continue."}</p>
        </div>
        <div className="relative"><User size={18} className={icon} />
          <input className={input} placeholder="Username" aria-label="Username" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="next" autoFocus required value={f.username} onChange={e => setF({ ...f, username: e.target.value })} /></div>
        <div className="relative"><Lock size={18} className={icon} />
          <input className={input} type={show ? "text" : "password"} placeholder={first ? "Password (8+ characters)" : "Password"} aria-label="Password" autoComplete={first ? "new-password" : "current-password"} enterKeyHint={first ? "next" : "go"} required value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
          <button type="button" aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1.5 grid h-10 w-10 place-items-center text-slate-400" onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
        {first && <div className="relative"><KeyRound size={18} className={icon} />
          <input className={input} placeholder="Setup code" aria-label="Setup code" autoCapitalize="none" autoCorrect="off" enterKeyHint="go" required value={f.setupCode} onChange={e => setF({ ...f, setupCode: e.target.value })} /></div>}
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <button className="btn w-full !py-3.5 text-base" disabled={busy}>{busy ? "Please wait…" : first ? "Create account" : "Log in"}</button>
        {!first && <p className="text-center text-sm text-slate-400">Forgot your password? Ask your Admin to reset it.</p>}
      </form>
    </div>
  );
}
