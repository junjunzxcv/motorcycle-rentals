/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { type Bike, peso } from "@/lib/bikes";
import { formatDate } from "@/lib/dates";

export type Avail = { free: boolean; nextFree: string | null };

export default function BikeCard({ bike, avail, query = "", delay = 0, freeLabel = "Available today" }: { bike: Bike; avail?: Avail; query?: string; delay?: number; freeLabel?: string }) {
  return (
    <Link
      href={`/bikes/${bike.id}${query}`}
      data-reveal
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
      className={`group relative block rounded-3xl border bg-white overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-20px_rgb(0_0_0/0.35)] ${avail && !avail.free ? "border-neutral-200 opacity-75" : "border-neutral-200 hover:border-ink"}`}
    >
      <div className="relative aspect-[4/3] bg-neutral-50 overflow-hidden">
        <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-brand-600 scale-0 group-hover:scale-100 transition duration-500 ease-out" aria-hidden />
        <img src={bike.image} alt={`${bike.brand} ${bike.model}`} loading="lazy" className="relative h-full w-full object-contain p-4 transition duration-500 group-hover:scale-110 group-hover:-rotate-2" />
        <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">{bike.displacementCc}cc</span>
        {avail && (
          <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold ${avail.free ? "bg-emerald-50 text-emerald-700" : "bg-neutral-900 text-white"}`}>
            {avail.free ? <><span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1 align-middle animate-pulse" />{freeLabel}</> : avail.nextFree ? `Free from ${formatDate(avail.nextFree).replace(/, \d{4}$/, "")}` : "Fully booked"}
          </span>
        )}
      </div>
      <div className="p-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">{bike.brand}</p>
          <h3 className="text-lg font-black leading-tight">{bike.model}</h3>
        </div>
        <p className="text-right shrink-0">
          <span className="block text-xl font-black text-brand-600">{peso(bike.dailyRate)}</span>
          <span className="text-xs text-neutral-500">per day</span>
        </p>
      </div>
      <div className="flex items-center justify-between border-t border-neutral-100 px-5 py-3 text-sm font-bold">
        <span className="text-neutral-500 font-medium">{bike.blurb.split(".")[0]}</span>
        <span className="text-brand-600 transition group-hover:translate-x-1 shrink-0 ml-2">Book →</span>
      </div>
    </Link>
  );
}
