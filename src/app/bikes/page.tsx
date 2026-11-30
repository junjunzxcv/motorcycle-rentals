import Link from "next/link";
import BikeCard from "@/components/BikeCard";
import QuickSearch from "@/components/QuickSearch";
import { bikes } from "@/lib/bikes";
import { getAvailability, safe } from "@/lib/bookings";
import OfflineNotice from "@/components/OfflineNotice";
import { daysInclusive, formatDate, isISODate, todayPH } from "@/lib/dates";
import { discountPct } from "@/lib/options";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bikes — MotoRent DVO" };

const filters = [
  { label: "All", q: "" },
  { label: "Honda", q: "honda" },
  { label: "Yamaha", q: "yamaha" },
  { label: "Under ₱500", q: "budget" },
  { label: "155cc", q: "155" },
];

export default async function BikesPage({ searchParams }: { searchParams: Promise<{ f?: string; start?: string; end?: string }> }) {
  const { f = "", start, end } = await searchParams;
  const today = todayPH();
  const hasDates = isISODate(start) && isISODate(end) && start >= today && end >= start;
  const { data: availOrNull, offline } = await safe(() => getAvailability(hasDates ? start : undefined, hasDates ? end : undefined), null);
  const avail = availOrNull ?? Object.fromEntries(bikes.map((b) => [b.id, { free: true, nextFree: null }]));
  const dateQs = hasDates ? `start=${start}&end=${end}` : "";
  const days = hasDates ? daysInclusive(start!, end!) : 0;
  const pct = discountPct(days);

  const list = bikes
    .filter((b) => {
      if (f === "honda" || f === "yamaha") return b.brand.toLowerCase() === f;
      if (f === "budget") return b.dailyRate < 500;
      if (f === "155") return b.displacementCc >= 155;
      return true;
    })
    .sort((a, b) => Number(avail[b.id].free) - Number(avail[a.id].free));
  const freeCount = list.filter((b) => avail[b.id].free).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <p className="eyebrow anim-rise">The fleet</p>
      <h1 className="mt-2 text-5xl sm:text-6xl font-black uppercase tracking-tighter anim-rise" style={{ animationDelay: "80ms" }}>
        {hasDates ? <>Free on<br className="sm:hidden" /> your dates</> : "All bikes"}
      </h1>
      <div className="mt-6 anim-rise" style={{ animationDelay: "160ms" }}>
        <QuickSearch today={today} compact initialStart={hasDates ? start : undefined} initialEnd={hasDates ? end : undefined} />
      </div>
      {offline && <OfflineNotice />}
      {hasDates && !offline && (
        <p className="mt-4 text-neutral-700" id="results">
          <b>{freeCount}</b> of {list.length} bikes are free {formatDate(start!)} → {formatDate(end!)} ({days} day{days > 1 ? "s" : ""}).
          {pct > 0 && <span className="ml-2 rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-0.5 text-sm font-bold">{pct}% long-stay discount applies</span>}
        </p>
      )}
      <div className="mt-6 -mx-4 px-4 flex gap-2 overflow-x-auto pb-1">
        {filters.map(({ label, q }) => {
          const qs = [q && `f=${q}`, dateQs].filter(Boolean).join("&");
          return (
            <Link key={label} href={qs ? `/bikes?${qs}` : "/bikes"} scroll={false}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold border transition ${f === q ? "bg-ink text-white border-ink" : "border-neutral-300 hover:border-ink"}`}>
              {label}
            </Link>
          );
        })}
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((b, i) => (
          <BikeCard key={b.id} bike={b} avail={offline ? undefined : avail[b.id]} query={hasDates && avail[b.id].free ? `?${dateQs}` : ""} delay={i * 70} freeLabel={hasDates ? "Free on your dates" : "Available today"} />
        ))}
      </div>
      {list.length === 0 && <p className="mt-8 text-neutral-500">No bikes match that filter.</p>}
      {hasDates && !offline && freeCount === 0 && (
        <p className="mt-8 rounded-2xl bg-neutral-50 p-5 text-neutral-700">
          Nothing free for those exact dates. <Link href="/#ask" className="font-bold text-brand-600">Ask us</Link> and we&apos;ll find you a ride.
        </p>
      )}
    </div>
  );
}
