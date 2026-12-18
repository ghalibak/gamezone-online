"use client";
import { useEffect, useState } from "react";
import { useApi } from "@/lib/useApi";
import { Badge, PageHeader } from "@/lib/ui";

export default function Settings() {
  const { data, error, send } = useApi<any>("/api/settings");
  const [cafe, setCafe] = useState({ name: "", address: "", phone: "" });
  const [mine, setMine] = useState({ current: "", next: "" });
  const [reset, setReset] = useState({ resetId: "", password: "" });
  const [note, setNote] = useState("");
  async function changeMine(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/auth", { method: "PUT", body: JSON.stringify(mine) });
    setNote(r.ok ? "Your password was changed." : (await r.json().catch(() => null))?.error ?? "Could not change password.");
    if (r.ok) setMine({ current: "", next: "" });
  }
  const [user, setUser] = useState({ username: "", password: "", role: "Staff" });
  useEffect(() => { if (data[0]) setCafe(data[0].cafe); }, [data]);
  return (
    <div className="max-w-3xl space-y-4">
      <PageHeader title="Settings" subtitle="Cafe details, backup and staff accounts" />
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); send("POST", cafe); }}>
        {(["name", "address", "phone"] as const).map(k => (
          <input key={k} className="field" placeholder={`Cafe ${k}`} aria-label={k} value={cafe[k]} onChange={e => setCafe({ ...cafe, [k]: e.target.value })} />
        ))}
        <button className="btn">Save details</button>
      </form>
      <a className="btn inline-block" href="/api/backup" download>Download backup</a>
      <h2 className="text-lg font-bold">Change my password</h2>
      <form className="flex flex-wrap gap-2" onSubmit={changeMine}>
        <input className="field" type="password" placeholder="Current password" required value={mine.current} onChange={e => setMine({ ...mine, current: e.target.value })} />
        <input className="field" type="password" placeholder="New password (8+)" required minLength={8} value={mine.next} onChange={e => setMine({ ...mine, next: e.target.value })} />
        <button className="btn">Change password</button>
      </form>
      {note && <p role="status" className="text-slate-600">{note}</p>}
      <h2 className="text-lg font-bold">Staff accounts</h2>
      <form className="flex flex-wrap gap-2" onSubmit={async e => { e.preventDefault(); if (await send("POST", user)) setUser({ username: "", password: "", role: "Staff" }); }}>
        <input className="field" placeholder="Username" required value={user.username} onChange={e => setUser({ ...user, username: e.target.value })} />
        <input className="field" type="password" placeholder="Password (8+)" required minLength={8} value={user.password} onChange={e => setUser({ ...user, password: e.target.value })} />
        <select className="field" aria-label="Role" value={user.role} onChange={e => setUser({ ...user, role: e.target.value })}><option>Staff</option><option>Admin</option></select>
        <button className="btn">Add account</button>
      </form>
      {data[0]?.users.some((u: any) => u.role === "Staff") && (
        <form className="flex flex-wrap gap-2" onSubmit={async e => { e.preventDefault(); if (await send("POST", { resetId: Number(reset.resetId), password: reset.password })) { setReset({ resetId: "", password: "" }); setNote("Staff password reset."); } }}>
          <select className="field" required aria-label="Staff to reset" value={reset.resetId} onChange={e => setReset({ ...reset, resetId: e.target.value })}>
            <option value="">Reset a staff password</option>
            {data[0].users.filter((u: any) => u.role === "Staff").map((u: any) => <option key={u.id} value={u.id}>{u.username}</option>)}
          </select>
          <input className="field" type="password" placeholder="New password (8+)" required minLength={8} value={reset.password} onChange={e => setReset({ ...reset, password: e.target.value })} />
          <button className="field">Reset password</button>
        </form>
      )}
      <p className="text-sm text-slate-500">Download a backup at the end of each day and keep it somewhere safe. Backups are saved as a .json file.</p>
      {data[0]?.users.map((u: any) => (
        <p key={u.id} className="flex items-center gap-3 bg-white rounded-xl border p-3"><span className="flex-1 font-semibold">{u.username}</span><Badge tone={u.role === "Admin" ? "violet" : "slate"}>{u.role}</Badge>
          {u.role === "Staff" && <button onClick={() => confirm(`Remove ${u.username}?`) && send("DELETE", undefined, `?id=${u.id}`)}>Remove</button>}
        </p>
      ))}
    </div>
  );
}
