"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const addDays = (s: string, n: number) => {
  const d = new Date(s + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export default function QuickSearch({ today, compact = false, initialStart, initialEnd }: { today: string; compact?: boolean; initialStart?: string; initialEnd?: string }) {
  const router = useRouter();
  const [start, setStart] = useState(initialStart ?? addDays(today, 1));
  const [end, setEnd] = useState(initialEnd ?? addDays(today, 3));
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/bikes?start=${start}&end=${end < start ? start : end}#results`);
  };
  return (
    <form
      onSubmit={go}
      className={`grid gap-2 rounded-3xl bg-white p-2 ${compact ? "sm:grid-cols-[1fr_1fr_auto] border border-neutral-200" : "sm:grid-cols-[1fr_1fr_auto] shadow-[0_20px_60px_-15px_rgb(0_0_0/0.25)] ring-1 ring-neutral-200"}`}
    >
      <label className="rounded-2xl px-4 py-2 hover:bg-neutral-50 focus-within:bg-neutral-50">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500">Pickup</span>
        <input type="date" required value={start} min={today} onChange={(e) => { setStart(e.target.value); if (end < e.target.value) setEnd(e.target.value); }} className="w-full bg-transparent font-bold outline-none" />
      </label>
      <label className="rounded-2xl px-4 py-2 hover:bg-neutral-50 focus-within:bg-neutral-50 sm:border-l sm:border-neutral-200">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500">Return</span>
        <input type="date" required value={end} min={start} onChange={(e) => setEnd(e.target.value)} className="w-full bg-transparent font-bold outline-none" />
      </label>
      <button className="btn-red btn-shine rounded-2xl px-7 text-base">See available bikes</button>
    </form>
  );
}
