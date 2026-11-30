/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import BookingPanel from "@/components/BookingPanel";
import { bikes, getBike, peso } from "@/lib/bikes";
import { getBookedRanges, MAX_ADVANCE_DAYS, MAX_RENTAL_DAYS, safe } from "@/lib/bookings";
import OfflineNotice from "@/components/OfflineNotice";
import { isISODate, todayPH } from "@/lib/dates";
import LeadForm from "@/components/LeadForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const b = getBike((await params).id);
  return { title: b ? `${b.brand} ${b.model} — MotoRent DVO` : "Not found" };
}

export default async function BikePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ start?: string; end?: string }> }) {
  const { id } = await params;
  const { start, end } = await searchParams;
  const bike = getBike(id);
  if (!bike) notFound();
  const { data: booked, offline } = await safe(() => getBookedRanges(bike.id), []);
  const today = todayPH();
  // Pre-fill dates from the search, but only if the range is valid and free.
  const prefill =
    isISODate(start) && isISODate(end) && start >= today && end >= start && !booked.some((r) => r.start <= end && start <= r.end)
      ? { initialStart: start, initialEnd: end }
      : {};
  const specs: [string, string][] = [
    ["Engine", `${bike.displacementCc}cc automatic`],
    ["Fuel tank", `${bike.fuelTankL} L`],
    ["Seat height", `${bike.seatHeightMm} mm`],
    ["Weight", `${bike.weightKg} kg`],
    ["Color", bike.color],
    ["Deposit", peso(bike.deposit)],
  ];
  const others = bikes.filter((b) => b.id !== bike.id && b.category === bike.category).concat(bikes.filter((b) => b.id !== bike.id && b.category !== bike.category)).slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10 pb-28 lg:pb-10">
      <Link href="/bikes" className="text-sm font-semibold text-neutral-500 hover:text-brand-600">← All bikes</Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_420px]">
        <div>
          <div className="relative overflow-hidden rounded-3xl bg-neutral-50 aspect-[4/3] flex items-center justify-center">
            <div className="absolute -right-[15%] -bottom-[25%] h-[80%] aspect-square rounded-full bg-brand-600 anim-rise" aria-hidden />
            <div className="absolute left-0 right-0 bottom-[12%] h-1.5 opacity-50 anim-road" aria-hidden />
            <img src={bike.image} alt={`${bike.brand} ${bike.model}`} className="relative h-full w-full object-contain p-6 sm:p-10 anim-ride-in" />
          </div>
          <p className="mt-2 text-xs text-neutral-400">
            Photo: <a href={bike.source} target="_blank" rel="noreferrer" className="underline">{bike.brand} Philippines</a>
          </p>
          <div className="mt-6">
            <p className="eyebrow">{bike.brand} · {bike.category}</p>
            <h1 className="mt-1 text-5xl sm:text-6xl font-black uppercase tracking-tighter anim-rise">{bike.model}</h1>
            <p className="mt-3 text-lg text-neutral-600">{bike.blurb}</p>
            <p className="mt-4">
              <span className="text-3xl font-black text-brand-600">{peso(bike.dailyRate)}</span>
              <span className="text-neutral-500"> / day</span>
            </p>
          </div>
          <dl className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-px bg-neutral-200 rounded-2xl overflow-hidden border border-neutral-200">
            {specs.map(([k, v]) => (
              <div key={k} className="bg-white p-4">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">{k}</dt>
                <dd className="mt-0.5 font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 rounded-2xl border-l-4 border-brand-600 bg-neutral-50 p-4 text-sm text-neutral-700">
            <b className="text-ink">Bring on pickup:</b> your driver&apos;s license (foreign licenses are fine for up to 90 days in the Philippines), a passport or valid ID, and the deposit in cash or GCash.
          </div>
        </div>
        <div className="lg:sticky lg:top-24 self-start">
          {offline ? <OfflineNotice booking /> : <BookingPanel
            bikeId={bike.id}
            dailyRate={bike.dailyRate}
            deposit={bike.deposit}
            booked={booked}
            today={today}
            {...prefill}
            maxDays={MAX_RENTAL_DAYS}
            maxAdvanceDays={MAX_ADVANCE_DAYS}
          />}
        </div>
      </div>

      <section className="mt-16 rounded-3xl bg-ink text-white p-6 sm:p-10 grid gap-8 md:grid-cols-[1fr_1.3fr]" data-reveal>
        <div>
          <p className="eyebrow text-brand-500!">Questions first?</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-black uppercase tracking-tighter">We&apos;ll hold the {bike.model} for you</h2>
          <p className="mt-3 text-white/70">Send your dates and we&apos;ll reply within the hour with a free 24-hour hold. No payment needed.</p>
        </div>
        <LeadForm bikeId={bike.id} dark />
      </section>

      <h2 className="mt-16 text-2xl font-black uppercase tracking-tight">Also consider</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {others.map((b) => (
          <Link key={b.id} href={`/bikes/${b.id}`} className="flex items-center gap-3 rounded-2xl border border-neutral-200 p-3 hover:border-ink">
            <img src={b.image} alt="" className="h-16 w-20 object-contain" loading="lazy" />
            <div>
              <p className="font-bold">{b.brand} {b.model}</p>
              <p className="text-sm text-neutral-500">{peso(b.dailyRate)} / day</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="lg:hidden fixed inset-x-0 bottom-0 z-20 border-t border-neutral-200 bg-white/95 backdrop-blur px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="font-black leading-tight">{bike.model}</p>
          <p className="text-sm"><span className="font-black text-brand-600">{peso(bike.dailyRate)}</span> <span className="text-neutral-500">/ day</span></p>
        </div>
        <a href="#book" className="btn-red">Check dates</a>
      </div>
    </div>
  );
}
