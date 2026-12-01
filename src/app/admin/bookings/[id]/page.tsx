import Link from "next/link";
import { notFound } from "next/navigation";
import BookingSummary from "@/components/BookingSummary";
import ContractUpload from "@/components/ContractUpload";
import { adminCancelAction } from "@/app/actions";
import { getBooking } from "@/lib/bookings";
import { formatDate } from "@/lib/dates";

export const dynamic = "force-dynamic";
export const metadata = { title: "Booking — Admin — MotoRent DVO" };

const isLink = (u: string) => u.startsWith("https://");

function FileLink({ url, label }: { url: string; label: string }) {
  if (!url) return <span className="text-neutral-400">Missing</span>;
  return isLink(url) ? (
    <a href={url} target="_blank" rel="noreferrer" className="font-bold text-brand-600 hover:underline">{label} ↗</a>
  ) : (
    <span className="text-neutral-500" title={url}>{label} (saved locally)</span>
  );
}

export default async function AdminBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = await getBooking(id);
  if (!b) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/admin" className="text-sm font-semibold text-neutral-500 hover:text-brand-600">← All bookings</Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-black uppercase tracking-tight font-mono">{b.id}</h1>
        <span className={`rounded-full px-3 py-1 text-xs font-black uppercase ${b.status === "confirmed" ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-500"}`}>{b.status}</span>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <BookingSummary booking={b} />

        <div className="space-y-6">
          <section className="rounded-3xl border border-neutral-200 p-5">
            <h2 className="font-black uppercase tracking-tight">Driver&apos;s license</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div className="col-span-2"><dt className="text-neutral-500">Number</dt><dd className="font-mono font-bold">{b.licenseNumber || "—"}</dd></div>
              <div><dt className="text-neutral-500">Issued by</dt><dd className="font-bold">{b.licenseCountry || "—"}</dd></div>
              <div><dt className="text-neutral-500">Expires</dt><dd className={`font-bold ${b.licenseExpiry && b.licenseExpiry < b.endDate ? "text-brand-600" : ""}`}>{b.licenseExpiry ? formatDate(b.licenseExpiry) : "—"}</dd></div>
              <div><dt className="text-neutral-500">Front</dt><dd><FileLink url={b.licenseFrontUrl} label="Open photo" /></dd></div>
              <div><dt className="text-neutral-500">Back</dt><dd><FileLink url={b.licenseBackUrl} label="Open photo" /></dd></div>
              <div className="col-span-2"><dt className="text-neutral-500">Contact</dt><dd className="font-bold">{b.customerEmail}</dd></div>
            </dl>
          </section>

          <section className="rounded-3xl border border-neutral-200 p-5">
            <h2 className="font-black uppercase tracking-tight">Contract &amp; agreement</h2>
            {b.contractUrls.length > 0 ? (
              <ul className="mt-3 space-y-1 text-sm">
                {b.contractUrls.map((u, i) => <li key={u}><FileLink url={u} label={`File ${i + 1}`} /></li>)}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-neutral-500">No files yet. Upload the signed contract on pickup.</p>
            )}
            <div className="mt-4"><ContractUpload bookingId={b.id} /></div>
          </section>

          {b.status === "confirmed" && (
            <form action={adminCancelAction}>
              <input type="hidden" name="id" value={b.id} />
              <button className="text-sm font-bold text-brand-600 hover:underline">Cancel this booking</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
