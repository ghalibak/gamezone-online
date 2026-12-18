"use client";
import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

export const toast = (message: string) => {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("gz-toast", { detail: message }));
};

export default function ToastHost() {
  const [items, setItems] = useState<{ id: number; text: string }[]>([]);
  useEffect(() => {
    const on = (e: Event) => {
      const id = Date.now() + Math.random();
      setItems(list => [...list.slice(-2), { id, text: String((e as CustomEvent).detail) }]);
      setTimeout(() => setItems(list => list.filter(x => x.id !== id)), 2600);
    };
    window.addEventListener("gz-toast", on);
    return () => window.removeEventListener("gz-toast", on);
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-4 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col items-center gap-2">
      {items.map(i => (
        <p key={i.id} className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-2xl">
          <CheckCircle2 size={18} className="text-emerald-400" /> {i.text}
        </p>
      ))}
    </div>
  );
}
