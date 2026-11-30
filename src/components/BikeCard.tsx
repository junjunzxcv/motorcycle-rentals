/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { type Bike, peso } from "@/lib/bikes";

export default function BikeCard({ bike }: { bike: Bike }) {
  return (
    <Link href={`/bikes/${bike.id}`} className="group block rounded-3xl border border-neutral-200 bg-white overflow-hidden hover:border-ink transition">
      <div className="relative aspect-[4/3] bg-neutral-50">
        <img src={bike.image} alt={`${bike.brand} ${bike.model}`} loading="lazy" className="h-full w-full object-contain p-4 transition duration-300 group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">{bike.displacementCc}cc</span>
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
    </Link>
  );
}
