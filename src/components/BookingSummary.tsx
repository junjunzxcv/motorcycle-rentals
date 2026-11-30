/* eslint-disable @next/next/no-img-element */
import { getBike, peso } from "@/lib/bikes";
import type { Booking } from "@/lib/bookings";
import { daysInclusive, formatDate } from "@/lib/dates";
import { getPickup, quote, timeLabel } from "@/lib/options";

export default function BookingSummary({ booking }: { booking: Booking }) {
  const bike = getBike(booking.bikeId);
  const days = daysInclusive(booking.startDate, booking.endDate);
  const q = bike ? quote(bike.dailyRate, days, booking.pickupLocation, booking.addons) : null;
  const pickup = getPickup(booking.pickupLocation);
  return (
    <div className="rounded-3xl border border-neutral-200 overflow-hidden">
      <div className="flex items-center gap-4 bg-neutral-50 p-4">
        {bike && <img src={bike.image} alt="" className="h-20 w-28 object-contain" />}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">{bike?.brand}</p>
          <p className="text-xl font-black">{bike?.model ?? booking.bikeId}</p>
          <p className="text-sm text-neutral-500">Ref <span className="font-mono font-bold text-ink">{booking.id}</span></p>
        </div>
      </div>
      <dl className="p-4 grid grid-cols-2 gap-4 text-sm">
        <div><dt className="text-neutral-500">Pickup</dt><dd className="font-bold">{formatDate(booking.startDate)}, {timeLabel(booking.pickupTime)}</dd></div>
        <div><dt className="text-neutral-500">Return</dt><dd className="font-bold">{formatDate(booking.endDate)}, by 6:00 PM</dd></div>
        <div className="col-span-2"><dt className="text-neutral-500">Pickup location</dt><dd className="font-bold">{pickup?.label ?? booking.pickupLocation}</dd></div>
        <div className="col-span-2"><dt className="text-neutral-500">Renter</dt><dd className="font-bold">{booking.customerName} · {booking.customerPhone}</dd></div>
      </dl>
      {q && (
        <div className="border-t border-neutral-200 p-4 text-sm">
          {q.lines.map((l) => (
            <div key={l.label} className="flex justify-between py-0.5"><span className="text-neutral-600">{l.label}</span><span className={`font-semibold ${l.amount < 0 ? "text-emerald-600" : ""}`}>{peso(l.amount)}</span></div>
          ))}
          <div className="mt-2 pt-2 border-t border-neutral-200 flex justify-between items-baseline">
            <span className="font-black uppercase text-xs tracking-wider">Total due on pickup</span>
            <span className="text-2xl font-black text-brand-600">{peso(booking.total)}</span>
          </div>
          {bike && <p className="mt-1 text-xs text-neutral-500">Plus a refundable {peso(bike.deposit)} deposit.</p>}
        </div>
      )}
    </div>
  );
}
