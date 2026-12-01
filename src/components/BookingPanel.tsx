"use client";

import { startTransition, useActionState, useMemo, useState } from "react";
import LicenseUpload from "./LicenseUpload";
import { bookAction, type BookingFormState } from "@/app/actions";
import { addons, discountPct, pickupLocations, pickupTimes, quote } from "@/lib/options";

type Range = { start: string; end: string };

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const addDays = (s: string, n: number) => {
  const d = new Date(s + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const countDays = (a: string, b: string) =>
  Math.round((new Date(b + "T00:00:00Z").getTime() - new Date(a + "T00:00:00Z").getTime()) / 86400000) + 1;
const nice = (s: string) =>
  new Date(s + "T00:00:00Z").toLocaleDateString("en-PH", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" });
const peso = (n: number) => (n < 0 ? "−₱" : "₱") + Math.abs(n).toLocaleString("en-PH");

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="pt-5 first:pt-0">
      <h3 className="flex items-center gap-2 font-black uppercase tracking-tight text-sm">
        <span className="h-6 w-6 rounded-full bg-ink text-white text-xs flex items-center justify-center">{n}</span>
        {title}
      </h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function BookingPanel({
  bikeId,
  dailyRate,
  deposit,
  booked,
  today,
  maxDays,
  maxAdvanceDays,
  initialStart,
  initialEnd,
}: {
  bikeId: string;
  dailyRate: number;
  deposit: number;
  booked: Range[];
  today: string;
  maxDays: number;
  maxAdvanceDays: number;
  initialStart?: string;
  initialEnd?: string;
}) {
  const [state, formAction, pending] = useActionState<BookingFormState, FormData>(bookAction, {});
  const [start, setStart] = useState<string | null>(initialStart ?? null);
  const [end, setEnd] = useState<string | null>(initialEnd ?? null);
  const [hint, setHint] = useState<string | null>(null);
  const [pickup, setPickup] = useState("wharf");
  const [time, setTime] = useState("09:00");
  const [extras, setExtras] = useState<string[]>([]);
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [view, setView] = useState(() => {
    const d = initialStart ?? today;
    return { y: +d.slice(0, 4), m: +d.slice(5, 7) - 1 };
  });

  const lastBookable = addDays(today, maxAdvanceDays);
  const bookedSet = useMemo(() => {
    const set = new Set<string>();
    for (const r of booked) for (let d = r.start; d <= r.end; d = addDays(d, 1)) set.add(d);
    return set;
  }, [booked]);
  const rangeHasBooked = (a: string, b: string) => {
    for (let d = a; d <= b; d = addDays(d, 1)) if (bookedSet.has(d)) return true;
    return false;
  };

  function pick(d: string) {
    setHint(null);
    if (!start || end || d < start) {
      setStart(d);
      setEnd(null);
      return;
    }
    if (rangeHasBooked(start, d)) return setHint("Those dates include days when this bike is already booked.");
    if (countDays(start, d) > maxDays) return setHint(`Rentals can be at most ${maxDays} days.`);
    setEnd(d);
  }

  const first = new Date(Date.UTC(view.y, view.m, 1));
  const blanks = first.getUTCDay();
  const monthDays = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const monthLabel = first.toLocaleDateString("en-PH", { timeZone: "UTC", month: "long", year: "numeric" });
  const canPrev = view.y * 12 + view.m > +today.slice(0, 4) * 12 + (+today.slice(5, 7) - 1);
  const move = (n: number) => setView(({ y, m }) => ({ y: y + Math.floor((m + n) / 12), m: (((m + n) % 12) + 12) % 12 }));

  const days = start && end ? countDays(start, end) : 0;
  const q = days ? quote(dailyRate, days, pickup, extras) : null;
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLocalError(null);
    if (!front || !back) {
      setLocalError("Please add photos of both the front and back of your driver's license.");
      return;
    }
    const fd = new FormData(e.currentTarget);
    fd.set("licenseFront", front);
    fd.set("licenseBack", back);
    startTransition(() => formAction(fd));
  }

  const toggle = (id: string) => setExtras((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));

  return (
    <div id="book" className="rounded-3xl border border-neutral-200 bg-white p-5 sm:p-6 scroll-mt-20 divide-y divide-neutral-100 [&>*]:pb-5 [&>*:last-child]:pb-0">
      <Step n={1} title="Pick your dates">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => move(-1)} disabled={!canPrev} className="h-9 w-9 rounded-full hover:bg-neutral-100 disabled:opacity-25 text-lg" aria-label="Previous month">‹</button>
          <span className="font-bold">{monthLabel}</span>
          <button type="button" onClick={() => move(1)} className="h-9 w-9 rounded-full hover:bg-neutral-100 text-lg" aria-label="Next month">›</button>
        </div>
        <div className="mt-2 grid grid-cols-7 text-center text-[11px] font-bold uppercase text-neutral-400">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => <div key={d} className="py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1 text-sm">
          {Array.from({ length: blanks }).map((_, i) => <div key={"b" + i} />)}
          {Array.from({ length: monthDays }).map((_, i) => {
            const d = iso(view.y, view.m, i + 1);
            const out = d < today || d > lastBookable;
            const taken = bookedSet.has(d);
            const inRange = !!start && (d === start || (!!end && d >= start && d <= end));
            const edge = d === start || d === end;
            return (
              <button
                key={d}
                type="button"
                data-date={d}
                disabled={out || taken}
                onClick={() => pick(d)}
                aria-label={`${nice(d)}${taken ? ", booked" : ""}`}
                className={[
                  "aspect-square rounded-full font-semibold transition",
                  taken ? "text-brand-200 line-through cursor-not-allowed" : "",
                  out && !taken ? "text-neutral-300 cursor-not-allowed" : "",
                  !out && !taken && !inRange ? "hover:bg-neutral-100" : "",
                  inRange ? (edge ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700 rounded-none") : "",
                  d === today && !inRange ? "ring-1 ring-neutral-300" : "",
                ].join(" ")}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex gap-4 text-xs text-neutral-500">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-600" /> Your dates</span>
          <span className="flex items-center gap-1.5"><span className="line-through text-brand-200 font-bold">12</span> Booked</span>
        </div>
        <p className="mt-3 text-sm text-neutral-600" aria-live="polite">
          {!start && "Tap your pickup date."}
          {start && !end && <>Pickup <b>{nice(start)}</b>. Now tap your return date (same day is fine).</>}
          {start && end && <><b>{nice(start)}</b> → <b>{nice(end)}</b> · {days} day{days > 1 ? "s" : ""}</>}
        </p>
        {hint && <p className="mt-1 text-sm font-semibold text-brand-600">{hint}</p>}
        {start && end && days < 3 && <p className="mt-2 text-xs font-semibold text-emerald-700">Tip: book 3+ days for 10% off, 7+ days for 15% off.</p>}
        {start && end && discountPct(days) > 0 && <p className="mt-2 text-xs font-bold text-emerald-700 anim-pop">🎉 {discountPct(days)}% long-stay discount applied</p>}
      </Step>

      <form onSubmit={submit} className={start && end ? "" : "opacity-40 pointer-events-none select-none"}>
        <input type="hidden" name="bikeId" value={bikeId} />
        <input type="hidden" name="startDate" value={start ?? ""} />
        <input type="hidden" name="endDate" value={end ?? ""} />

        <Step n={2} title="Pickup">
          <div className="grid gap-2">
            {pickupLocations.map((p) => (
              <label key={p.id} className={`flex items-start gap-3 rounded-2xl border p-3 cursor-pointer transition ${pickup === p.id ? "border-brand-600 bg-brand-50/50" : "border-neutral-200 hover:border-neutral-400"}`}>
                <input type="radio" name="pickupLocation" value={p.id} checked={pickup === p.id} onChange={() => setPickup(p.id)} className="mt-1 accent-brand-600" />
                <span className="flex-1">
                  <span className="block font-bold text-sm">{p.label}</span>
                  <span className="block text-xs text-neutral-500">{p.note}</span>
                </span>
                <span className="text-sm font-bold">{p.fee ? `+${peso(p.fee)}` : "Free"}</span>
              </label>
            ))}
          </div>
          <label className="mt-3 block text-sm font-semibold">
            Pickup time
            <select name="pickupTime" value={time} onChange={(e) => setTime(e.target.value)} className="field">
              {pickupTimes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </label>
          <p className="mt-1 text-xs text-neutral-500">Return by 6:00 PM on your return date.</p>
        </Step>

        <Step n={3} title="Add-ons">
          <div className="grid grid-cols-2 gap-2">
            {addons.map((a) => {
              const on = extras.includes(a.id);
              return (
                <label key={a.id} className={`rounded-2xl border p-3 cursor-pointer transition ${on ? "border-brand-600 bg-brand-50/50" : "border-neutral-200 hover:border-neutral-400"}`}>
                  <input type="checkbox" name="addons" value={a.id} checked={on} onChange={() => toggle(a.id)} className="sr-only" />
                  <span className="flex items-center justify-between">
                    <span className="font-bold text-sm">{a.label}</span>
                    <span className={`h-5 w-5 rounded-md border flex items-center justify-center text-xs ${on ? "bg-brand-600 border-brand-600 text-white" : "border-neutral-300"}`}>{on ? "✓" : ""}</span>
                  </span>
                  <span className="block text-xs text-neutral-500 mt-0.5">{a.note}</span>
                  <span className="block text-xs font-bold mt-1">+{peso(a.perDay)}/day</span>
                </label>
              );
            })}
          </div>
        </Step>

        <Step n={4} title="Your details">
          <div className="grid gap-3">
            <label className="block text-sm font-semibold">Full name<input name="name" required minLength={2} autoComplete="name" className="field" /></label>
            <label className="block text-sm font-semibold">Email<input name="email" type="email" required autoComplete="email" className="field" /></label>
            <label className="block text-sm font-semibold">Mobile number<input name="phone" required type="tel" placeholder="0917 123 4567" autoComplete="tel" className="field" /></label>
          </div>
        </Step>

        <Step n={5} title="Driver's license">
          <p className="text-xs text-neutral-500">Required for every rental. Your photos are stored privately and only our staff can see them.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <LicenseUpload side="Front" file={front} onChange={setFront} />
            <LicenseUpload side="Back" file={back} onChange={setBack} />
          </div>
          <div className="mt-3 grid gap-3">
            <label className="block text-sm font-semibold">License number<input name="licenseNumber" required minLength={4} autoComplete="off" className="field uppercase" placeholder="e.g. N01-23-456789" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-semibold">Issuing country<input name="licenseCountry" required defaultValue="Philippines" autoComplete="country-name" className="field" /></label>
              <label className="block text-sm font-semibold">Expiry date<input name="licenseExpiry" required type="date" min={end ?? today} className="field" /></label>
            </div>
          </div>
        </Step>

        <section className="pt-5">
          {q && (
            <div className="rounded-2xl bg-neutral-50 p-4 text-sm">
              {q.lines.map((l) => (
                <div key={l.label} className="flex justify-between py-0.5"><span className="text-neutral-600">{l.label}</span><span className={`font-semibold ${l.amount < 0 ? "text-emerald-600" : ""}`}>{peso(l.amount)}</span></div>
              ))}
              <div className="mt-2 pt-2 border-t border-neutral-200 flex justify-between items-baseline">
                <span className="font-black uppercase text-xs tracking-wider">Total</span>
                <span className="text-2xl font-black text-brand-600">{peso(q.total)}</span>
              </div>
              <p className="mt-1 text-xs text-neutral-500">Plus a refundable {peso(deposit)} deposit, paid on pickup.</p>
            </div>
          )}
          {(localError || state.error) && <p className="mt-3 text-sm font-semibold text-brand-600" role="alert">{localError || state.error}</p>}
          <button disabled={pending || !q} className="btn-red btn-shine w-full mt-4 py-4 text-base disabled:opacity-60">
            {pending ? "Uploading & booking…" : q ? `Confirm booking · ${peso(q.total)}` : "Choose your dates first"}
          </button>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-neutral-600">
            <span className="rounded-xl bg-neutral-50 py-2">💸 Pay on pickup</span>
            <span className="rounded-xl bg-neutral-50 py-2">↩️ Free cancel</span>
            <span className="rounded-xl bg-neutral-50 py-2">⛑️ Helmet incl.</span>
          </div>
        </section>
      </form>
    </div>
  );
}
