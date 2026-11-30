import { SHOP } from "@/lib/options";

export const metadata = { title: "Contact — MotoRent DVO" };

export default function ContactPage() {
  const items: [string, string][] = [
    ["Shop", SHOP.address],
    ["Hours", SHOP.hours],
    ["Call or text", SHOP.phone],
    ["Email", SHOP.email],
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14 grid gap-10 md:grid-cols-2">
      <div>
        <p className="eyebrow">Contact</p>
        <h1 className="mt-2 text-4xl sm:text-5xl font-black uppercase tracking-tight">Find us in Babak</h1>
        <p className="mt-3 text-neutral-600">Five minutes from Caliclic Wharf, on the main road towards Peñaplata.</p>
        <dl className="mt-8 grid gap-px bg-neutral-200 rounded-2xl overflow-hidden border border-neutral-200">
          {items.map(([k, v]) => (
            <div key={k} className="bg-white p-4">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">{k}</dt>
              <dd className="mt-0.5 font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-neutral-400">Mock project: these contact details are placeholders.</p>
      </div>
      <div className="rounded-3xl overflow-hidden border border-neutral-200 min-h-80 bg-neutral-100">
        <iframe
          title="Map of Babak, Samal Island"
          className="w-full h-full min-h-80"
          loading="lazy"
          src="https://www.openstreetmap.org/export/embed.html?bbox=125.66%2C7.08%2C125.74%2C7.14&layer=mapnik&marker=7.1105%2C125.7036"
        />
      </div>
    </div>
  );
}
