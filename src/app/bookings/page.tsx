import { redirect } from "next/navigation";

export const metadata = { title: "Find my booking — MotoRent DVO" };

async function find(form: FormData) {
  "use server";
  const ref = String(form.get("ref") ?? "").trim().toUpperCase();
  if (ref) redirect(`/bookings/${encodeURIComponent(ref.startsWith("MR-") ? ref : "MR-" + ref)}`);
}

export default function FindBooking() {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:py-20">
      <p className="eyebrow">My booking</p>
      <h1 className="mt-2 text-4xl font-black uppercase tracking-tight">Find your booking</h1>
      <p className="mt-2 text-neutral-600">Enter the reference from your confirmation page, like MR-1A2B3C4D.</p>
      <form action={find} className="mt-6 flex gap-2">
        <input name="ref" required placeholder="MR-XXXXXXXX" className="field mt-0! font-mono uppercase" autoCapitalize="characters" />
        <button className="btn-red shrink-0">Find</button>
      </form>
    </div>
  );
}
