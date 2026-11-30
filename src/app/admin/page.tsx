import Link from "next/link";
import { adminCancelAction } from "@/app/actions";
import { bikes, getBike, peso } from "@/lib/bikes";
import { listBookings } from "@/lib/bookings";
import { formatDate, todayPH } from "@/lib/dates";
import { getAddon, getPickup, timeLabel } from "@/lib/options";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — MotoRent DVO" };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ bike?: string; show?: string }> }) {
  const { bike: bikeFilter, show } = await searchParams;
  const today = todayPH();
  const all = await listBookings();
  const list = all.filter(
    (b) => (!bikeFilter || b.bikeId === bikeFilter) && (show === "all" || (b.status === "confirmed" && b.endDate >= today))
  );
  const active = all.filter((b) => b.status === "confirmed" && b.endDate >= today);
  const outToday = active.filter((b) => b.startDate <= today && b.endDate >= today).length;
  const revenue = active.reduce((s, b) => s + b.total, 0);
  const qs = (o: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ bike: bikeFilter, show, ...o }).filter(([, v]) => v) as [string, string][]);
    return p.toString() ? `/admin?${p}` : "/admin";
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow">Staff</p>
      <h1 className="mt-2 text-4xl font-black uppercase tracking-tight">Bookings</h1>

      <div className="mt-6 grid grid-cols-3 gap-px bg-neutral-200 rounded-2xl overflow-hidden border border-neutral-200">
        {[["Upcoming & active", active.length], ["Out today", outToday], ["Upcoming revenue", peso(revenue)]].map(([k, v]) => (
          <div key={k} className="bg-white p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">{k}</p>
            <p className="text-2xl font-black">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        <Link href={qs({ show: undefined })} className={`rounded-full px-4 py-2 font-bold border ${show !== "all" ? "bg-ink text-white border-ink" : "border-neutral-300"}`}>Upcoming</Link>
        <Link href={qs({ show: "all" })} className={`rounded-full px-4 py-2 font-bold border ${show === "all" ? "bg-ink text-white border-ink" : "border-neutral-300"}`}>All incl. past & cancelled</Link>
        <form className="ml-auto" action="/admin">
          {show && <input type="hidden" name="show" value={show} />}
          <select name="bike" defaultValue={bikeFilter ?? ""} className="rounded-full border border-neutral-300 px-4 py-2 font-bold" aria-label="Filter by bike">
            <option value="">All bikes</option>
            {bikes.map((b) => <option key={b.id} value={b.id}>{b.brand} {b.model}</option>)}
          </select>
          <button className="ml-2 rounded-full border border-neutral-300 px-4 py-2 font-bold">Filter</button>
        </form>
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-neutral-200">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 text-left text-[11px] uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="p-3">Ref</th><th className="p-3">Bike</th><th className="p-3">Dates</th><th className="p-3">Pickup</th>
              <th className="p-3">Add-ons</th><th className="p-3">Customer</th><th className="p-3 text-right">Total</th><th className="p-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {list.map((b) => {
              const bike = getBike(b.bikeId);
              return (
                <tr key={b.id} className={b.status === "cancelled" ? "text-neutral-400" : ""}>
                  <td className="p-3 font-mono font-bold whitespace-nowrap"><Link href={`/bookings/${b.id}`} className="hover:text-brand-600">{b.id}</Link></td>
                  <td className="p-3 whitespace-nowrap">{bike ? `${bike.brand} ${bike.model}` : b.bikeId}</td>
                  <td className="p-3 whitespace-nowrap">{formatDate(b.startDate)} → {formatDate(b.endDate)}</td>
                  <td className="p-3 whitespace-nowrap">{getPickup(b.pickupLocation)?.label ?? b.pickupLocation}<br /><span className="text-neutral-500">{timeLabel(b.pickupTime)}</span></td>
                  <td className="p-3">{b.addons.length ? b.addons.map((a) => getAddon(a)?.label ?? a).join(", ") : "—"}</td>
                  <td className="p-3">{b.customerName}<br /><span className="text-neutral-500">{b.customerPhone} · {b.customerEmail}</span></td>
                  <td className="p-3 text-right font-bold whitespace-nowrap">{peso(b.total)}</td>
                  <td className="p-3 text-right">
                    {b.status === "cancelled" ? (
                      <span className="text-xs font-bold uppercase">Cancelled</span>
                    ) : (
                      <form action={adminCancelAction}>
                        <input type="hidden" name="id" value={b.id} />
                        <input type="hidden" name="bikeId" value={b.bikeId} />
                        <button className="text-xs font-bold text-brand-600 hover:underline">Cancel</button>
                      </form>
                    )}
                  </td>
                </tr>
              );
            })}
            {list.length === 0 && (
              <tr><td colSpan={8} className="p-8 text-center text-neutral-500">No bookings to show.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
