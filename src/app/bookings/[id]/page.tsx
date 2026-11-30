import Link from "next/link";
import { notFound } from "next/navigation";
import BookingSummary from "@/components/BookingSummary";
import { cancelAction } from "@/app/actions";
import { getBooking } from "@/lib/bookings";
import { todayPH } from "@/lib/dates";
import { SHOP, getPickup } from "@/lib/options";
import { addDays } from "@/lib/dates";
import { getBike } from "@/lib/bikes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your booking — MotoRent DVO" };

export default async function BookingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const { id } = await params;
  const isNew = (await searchParams).new === "1";
  const booking = await getBooking(id.toUpperCase());
  if (!booking) notFound();
  const cancelled = booking.status === "cancelled";
  const canCancel = !cancelled && booking.startDate > todayPH();

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-14">
      {cancelled ? (
        <>
          <p className="eyebrow text-neutral-500!">Cancelled</p>
          <h1 className="mt-2 text-4xl font-black uppercase tracking-tight">Booking cancelled</h1>
          <p className="mt-2 text-neutral-600">This booking has been cancelled and the dates are open again.</p>
        </>
      ) : (
        <>
          <div className="h-16 w-16 rounded-full bg-brand-600 text-white flex items-center justify-center text-3xl font-black anim-pop">✓</div>
          <h1 className="mt-4 text-4xl font-black uppercase tracking-tight">{isNew ? "You're booked!" : "Your booking"}</h1>
          <p className="mt-2 text-neutral-600">
            Save your reference <b className="font-mono text-ink">{booking.id}</b>. You&apos;ll need it to view or cancel this booking.
          </p>
        </>
      )}

      <div className="mt-8"><BookingSummary booking={booking} /></div>

      {!cancelled && (
        <div className="mt-6 rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-700">
          <p className="font-bold text-ink">What&apos;s next</p>
          <ul className="mt-2 list-disc pl-5 space-y-1">
            <li>We&apos;ll text you the day before to confirm your pickup.</li>
            <li>Bring your driver&apos;s license, a passport or ID, and the deposit.</li>
            <li>Questions? Call or text {SHOP.phone}.</li>
          </ul>
        </div>
      )}

      {!cancelled && (() => {
        const bike = getBike(booking.bikeId);
        const title = encodeURIComponent(`Scooter pickup: ${bike?.brand} ${bike?.model} (MotoRent DVO)`);
        const details = encodeURIComponent(`Booking ${booking.id}. Bring your license, ID and deposit. Questions: ${SHOP.phone}`);
        const where = encodeURIComponent(getPickup(booking.pickupLocation)?.label ?? "Samal Island");
        const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${booking.startDate.replaceAll("-", "")}/${addDays(booking.endDate, 1).replaceAll("-", "")}&details=${details}&location=${where}`;
        const share = encodeURIComponent(`I booked a ${bike?.model} on Samal Island for ${booking.startDate}! Ref ${booking.id}`);
        return (
          <div className="mt-6 grid grid-cols-2 gap-3">
            <a href={gcal} target="_blank" rel="noreferrer" className="btn-ghost">📅 Add to calendar</a>
            <a href={`https://wa.me/?text=${share}`} target="_blank" rel="noreferrer" className="btn-ghost">💬 Share trip</a>
          </div>
        );
      })()}

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/bikes" className="btn-ghost">Browse more bikes</Link>
        {canCancel && (
          <form action={cancelAction}>
            <input type="hidden" name="id" value={booking.id} />
            <input type="hidden" name="bikeId" value={booking.bikeId} />
            <button className="btn text-brand-600 hover:bg-brand-50">Cancel booking</button>
          </form>
        )}
      </div>
    </div>
  );
}
