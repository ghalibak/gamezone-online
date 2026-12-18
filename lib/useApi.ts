"use client";
import { toast } from "./toast";
import { useCallback, useEffect, useState } from "react";
export function useApi<T>(url: string) {
  const [data, setData] = useState<T[]>([]);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const r = await fetch(url).catch(() => null);
    if (r?.ok) setData(await r.json()); else setError("Could not load data.");
  }, [url]);
  useEffect(() => { load(); }, [load]);
  async function send(method: string, body?: object, query = "", message?: string) {
    const r = await fetch(url + query, { method, body: body && JSON.stringify(body) }).catch(() => null);
    const msg = r?.ok ? "" : (await r?.json().catch(() => null))?.error ?? "Something went wrong.";
    setError(msg); await load();
    if (!msg && method !== "GET") toast(message ?? (method === "DELETE" ? "Deleted" : "Saved"));
    return !msg;
  }
  return { data, error, send };
}
