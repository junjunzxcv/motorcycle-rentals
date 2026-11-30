import Link from "next/link";
import BikeCard from "@/components/BikeCard";
import { bikes } from "@/lib/bikes";

export const metadata = { title: "Bikes — MotoRent DVO" };

const filters = [
  { label: "All", q: "" },
  { label: "Honda", q: "honda" },
  { label: "Yamaha", q: "yamaha" },
  { label: "Under ₱500", q: "budget" },
  { label: "155cc", q: "155" },
];

export default async function BikesPage({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const f = (await searchParams).f ?? "";
  const list = bikes.filter((b) => {
    if (f === "honda" || f === "yamaha") return b.brand.toLowerCase() === f;
    if (f === "budget") return b.dailyRate < 500;
    if (f === "155") return b.displacementCc >= 155;
    return true;
  });
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <p className="eyebrow">The fleet</p>
      <h1 className="mt-2 text-4xl sm:text-5xl font-black uppercase tracking-tight">All bikes</h1>
      <p className="mt-2 text-neutral-600">All automatic. Prices are per day, counting pickup and return days.</p>
      <div className="mt-6 -mx-4 px-4 flex gap-2 overflow-x-auto pb-1">
        {filters.map(({ label, q }) => (
          <Link
            key={label}
            href={q ? `/bikes?f=${q}` : "/bikes"}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold border transition ${
              f === q ? "bg-ink text-white border-ink" : "border-neutral-300 hover:border-ink"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((b) => (
          <BikeCard key={b.id} bike={b} />
        ))}
      </div>
      {list.length === 0 && <p className="mt-8 text-neutral-500">No bikes match that filter.</p>}
    </div>
  );
}
