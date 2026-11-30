"use client";

import { useActionState } from "react";
import { leadAction, type LeadFormState } from "@/app/actions";
import { bikes } from "@/lib/bikes";

export default function LeadForm({ bikeId = "", dark = false }: { bikeId?: string; dark?: boolean }) {
  const [state, action, pending] = useActionState<LeadFormState, FormData>(leadAction, {});
  const field = dark
    ? "mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-3 text-white placeholder:text-white/40 outline-none focus:border-brand-500"
    : "field";
  if (state.done) {
    return (
      <div className={`rounded-3xl p-6 text-center anim-pop ${dark ? "bg-white/5" : "bg-neutral-50"}`}>
        <div className="mx-auto h-12 w-12 rounded-full bg-brand-600 text-white flex items-center justify-center text-xl font-black">✓</div>
        <p className="mt-3 font-black text-lg">Got it! We&apos;ll reply within the hour.</p>
        <p className={`text-sm ${dark ? "text-white/60" : "text-neutral-500"}`}>Daily, 7 AM – 6 PM Philippine time.</p>
      </div>
    );
  }
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="text-sm font-semibold">Name<input name="name" required minLength={2} className={field} /></label>
      <label className="text-sm font-semibold">WhatsApp, mobile or email<input name="contact" required minLength={5} className={field} placeholder="+63 917… or you@mail.com" /></label>
      <label className="text-sm font-semibold">Arriving<input name="startDate" type="date" className={field} /></label>
      <label className="text-sm font-semibold">Leaving<input name="endDate" type="date" className={field} /></label>
      <label className="text-sm font-semibold sm:col-span-2">Bike (optional)
        <select name="bikeId" defaultValue={bikeId} className={field}>
          <option value="">Not sure yet, recommend one</option>
          {bikes.map((b) => <option key={b.id} value={b.id}>{b.brand} {b.model}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold sm:col-span-2">Question<textarea name="message" rows={3} className={field} placeholder="e.g. Two of us, staying near Kaputian. Which bike is best?" /></label>
      {state.error && <p className="sm:col-span-2 text-sm font-semibold text-brand-500" role="alert">{state.error}</p>}
      <button disabled={pending} className="btn-red btn-shine sm:col-span-2 py-4 text-base">{pending ? "Sending…" : "Get a reply within the hour"}</button>
    </form>
  );
}
