import Link from "next/link";

// Shown when the Google Sheet can't be reached, so visitors can still send an inquiry.
export default function OfflineNotice({ booking = false }: { booking?: boolean }) {
  return (
    <div className="mt-4 rounded-3xl border border-brand-200 bg-brand-50 p-5 text-sm text-neutral-700">
      <p className="font-black text-ink uppercase tracking-tight">{booking ? "Online booking is paused" : "Live availability is paused"}</p>
      <p className="mt-1">We can&apos;t load the calendar right now. Send us your dates and we&apos;ll confirm by message within the hour.</p>
      <Link href="/#ask" className="btn-red mt-3">Send an inquiry</Link>
    </div>
  );
}
