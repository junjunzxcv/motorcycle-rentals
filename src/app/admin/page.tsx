import Link from "next/link";
import { adminCancelAction, adminLeadStatusAction } from "@/app/actions";
import { bikes, getBike, peso } from "@/lib/bikes";
import { listBookings, listLeads } from "@/lib/bookings";
import { formatDate, todayPH } from "@/lib/dates";
import { getAddon, getPickup, timeLabel } from "@/lib/options";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — MotoRent DVO" };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ bike?: string; show?: string }> }) {
  const { bike: bikeFilter, show } = await searchParams;
  const today = todayPH();
  let all: Awaited<ReturnType<typeof listBookings>>, leads: Awaited<ReturnType<typeof listLeads>>;
  try {
    [all, leads] = await Promise.all([listBookings(), listLeads()]);
  } catch (e) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <h1 className="text-3xl font-black uppercase">Can&apos;t reach the Google Sheet</h1>
        <p className="mt-3 text-neutral-700">{(e as Error).message}</p>
        <p className="mt-3 text-sm text-neutral-500">Open <a href="/api/health" className="underline">/api/health</a> for a setup check, and see the README for the Apps Script steps.</p>
      </div>
    );
  }
  const openLeads = leads.filter((l) => l.status === "new" || l.status === "contacted");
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
      <h1 className="mt-2 text-4xl font-black uppercase tracking-tight">Dashboard</h1>
      <p className="mt-1 text-sm text-neutral-500">Data lives in the Google Sheet. Bookings and leads can also be edited there directly.</p>

      <h2 className="mt-8 text-2xl font-black uppercase tracking-tight">Leads <span className="text-brand-600">{openLeads.length}</span> <span className="text-sm text-neutral-500 normal-case font-semibold">open</span></h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-neutral-200">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 text-left text-[11px] uppercase tracking-wider text-neutral-500">
            <tr><th className="p-3">Received</th><th className="p-3">Name</th><th className="p-3">Contact</th><th className="p-3">Interest</th><th className="p-3">Message</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {leads.slice(0, 50).map((l) => {
              const bike = getBike(l.bikeId);
              return (
                <tr key={l.id} className={l.status === "lost" || l.status === "booked" ? "text-neutral-400" : ""}>
                  <td className="p-3 whitespace-nowrap">{new Date(l.createdAt).toLocaleString("en-PH", { timeZone: "Asia/Manila", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</td>
                  <td className="p-3 font-bold">{l.name}</td>
                  <td className="p-3">{l.contact}</td>
                  <td className="p-3 whitespace-nowrap">{bike ? `${bike.brand} ${bike.model}` : "Any bike"}{l.startDate && <><br /><span className="text-neutral-500">{formatDate(l.startDate)}{l.endDate && ` → ${formatDate(l.endDate)}`}</span></>}</td>
                  <td className="p-3 max-w-xs">{l.message || "—"}</td>
                  <td className="p-3">
                    <form action={adminLeadStatusAction} className="flex gap-1">
                      <input type="hidden" name="id" value={l.id} />
                      <select name="status" defaultValue={l.status} className="rounded-lg border border-neutral-300 px-2 py-1 text-xs font-bold" aria-label="Lead status">
                        {["new", "contacted", "booked", "lost"].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button className="text-xs font-bold text-brand-600">Save</button>
                    </form>
                  </td>
                </tr>
              );
            })}
            {leads.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-neutral-500">No leads yet.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2 className="mt-12 text-2xl font-black uppercase tracking-tight">Bookings</h2>
      <div className="mt-3 grid grid-cols-3 gap-px bg-neutral-200 rounded-2xl overflow-hidden border border-neutral-200">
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
                  <td className="p-3 font-mono font-bold whitespace-nowrap"><Link href={`/admin/bookings/${b.id}`} className="hover:text-brand-600 underline decoration-neutral-300">{b.id}</Link>
                    <div className="mt-1 flex gap-1 font-sans text-[10px] font-bold uppercase">
                      <span className={b.licenseFrontUrl && b.licenseBackUrl ? "text-emerald-700" : "text-neutral-400"}>{b.licenseFrontUrl && b.licenseBackUrl ? "✓ License" : "No license"}</span>
                      <span className={b.contractUrls.length ? "text-emerald-700" : "text-brand-600"}>· {b.contractUrls.length ? `✓ Contract (${b.contractUrls.length})` : "No contract"}</span>
                    </div></td>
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
