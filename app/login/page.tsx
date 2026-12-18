"use client";
import { useEffect, useState } from "react";
import { Gamepad2, User, Lock, Eye, EyeOff, Timer, Wallet, CalendarDays } from "lucide-react";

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
    setError((await r?.json().catch(() => null))?.error ?? "Login failed. Check the server window.");
    setBusy(false);
  }
  const input = "field w-full !pl-11";
  return (
    <div className="grid md:grid-cols-2 w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-[0_30px_80px_rgba(0,0,0,.5)]">
      <div className="hidden md:flex flex-col justify-between gap-10 p-10 text-white bg-gradient-to-br from-[#312e81] via-[#4c1d95] to-[#7c3aed]">
        <p className="flex items-center gap-2 text-xl font-extrabold tracking-widest"><Gamepad2 /> GAMEZONE</p>
        <div className="space-y-5">
          <h2 className="text-3xl font-extrabold leading-tight">Run your gaming cafe, effortlessly.</h2>
          {[[Timer, "Live session timers and billing"], [CalendarDays, "Bookings without clashes"], [Wallet, "Payments, receipts and reports"]].map(([Icon, text]: any) => (
            <p key={text} className="flex items-center gap-3 text-white/85"><Icon size={20} /> {text}</p>
          ))}
        </div>
        <p className="text-sm text-white/60">Your data stays on this computer.</p>
      </div>
      <form onSubmit={submit} data-plain className="space-y-4 !p-8 md:!p-12 self-center">
        <p className="flex items-center gap-2 font-extrabold tracking-widest text-[#4c1d95] md:hidden"><Gamepad2 size={20} /> GAMEZONE</p>
        <h1 className="!text-3xl">{first ? "Create Admin account" : "Welcome back"}</h1>
        <p className="text-slate-500">{first ? "Choose the username and password you will use to log in." : "Log in to continue."}</p>
        <div className="relative"><User size={18} className="absolute left-4 top-3.5 text-slate-400" />
          <input className={input} placeholder="Username" aria-label="Username" autoFocus required value={f.username} onChange={e => setF({ ...f, username: e.target.value })} /></div>
        <div className="relative"><Lock size={18} className="absolute left-4 top-3.5 text-slate-400" />
          <input className={input} type={show ? "text" : "password"} placeholder={first ? "Password (8+ characters)" : "Password"} aria-label="Password" required value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
          <button type="button" aria-label={show ? "Hide password" : "Show password"} className="absolute right-4 top-3.5 text-slate-400" onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
        {first && <div className="relative"><Lock size={18} className="absolute left-4 top-3.5 text-slate-400" />
          <input className={input} placeholder="Setup code" aria-label="Setup code" required value={f.setupCode} onChange={e => setF({ ...f, setupCode: e.target.value })} /></div>}
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <button className="btn w-full !py-3" disabled={busy}>{busy ? "Please wait…" : first ? "Create account" : "Log in"}</button>
      </form>
    </div>
  );
}
