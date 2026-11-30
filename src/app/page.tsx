/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import BikeCard from "@/components/BikeCard";
import { bikes, getBike, peso } from "@/lib/bikes";

const perks = [
  ["Wharf pickup", "We meet you at Caliclic Wharf as you step off the ferry from Davao."],
  ["Resort delivery", "Staying further out? We bring the scooter to your resort's gate."],
  ["Helmet included", "Every rental comes with a clean helmet. Add rain gear or a phone holder."],
  ["See availability live", "Every bike has its own calendar. Pick open dates and book in a minute."],
];

const spots = [
  ["Hagimit Falls", "Cascading pools in Peñaplata", "25 min"],
  ["Monfort Bat Sanctuary", "World's largest colony of fruit bats", "35 min"],
  ["Kaputian Beach", "Long white-sand public beach", "50 min"],
  ["Vanishing Island", "Sandbar that disappears at high tide", "Boat from Babak"],
];

export default function Home() {
  const hero = getBike("yamaha-nmax")!;
  const cheapest = Math.min(...bikes.map((b) => b.dailyRate));
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:pt-16 sm:pb-20 grid gap-8 md:grid-cols-2 md:items-center">
          <div>
            <p className="eyebrow">Samal Island · Davao</p>
            <h1 className="mt-4 text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[0.95] uppercase">
              Ride the<br />island <span className="text-brand-600">your way.</span>
            </h1>
            <p className="mt-5 text-lg text-neutral-600 max-w-md">
              Automatic scooters for exploring Samal&apos;s beaches, falls and viewpoints. From {peso(cheapest)} a day, picked up right at the wharf.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/bikes" className="btn-red">Browse bikes →</Link>
              <Link href="/faq" className="btn-ghost">How it works</Link>
            </div>
            <div className="mt-10 flex gap-8 text-sm">
              <div><p className="text-3xl font-black">{bikes.length}</p><p className="text-neutral-500">scooters</p></div>
              <div><p className="text-3xl font-black">110–155<span className="text-base">cc</span></p><p className="text-neutral-500">all automatic</p></div>
              <div><p className="text-3xl font-black">7AM</p><p className="text-neutral-500">earliest pickup</p></div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-x-6 bottom-4 top-10 rounded-[2.5rem] bg-brand-600 rotate-[-3deg]" aria-hidden />
            <img src={hero.image} alt={`${hero.brand} ${hero.model}`} className="relative w-full drop-shadow-2xl" />
          </div>
        </div>
      </section>

      <section className="border-y border-neutral-200 bg-neutral-50">
        <div className="mx-auto max-w-6xl px-4 py-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map(([t, d], i) => (
            <div key={t}>
              <p className="text-brand-600 font-black text-sm">0{i + 1}</p>
              <h3 className="mt-1 font-black text-lg uppercase tracking-tight">{t}</h3>
              <p className="mt-1 text-sm text-neutral-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="eyebrow">The fleet</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-black uppercase tracking-tight">Pick your ride</h2>
          </div>
          <Link href="/bikes" className="text-sm font-bold hover:text-brand-600 shrink-0">All {bikes.length} bikes →</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {["honda-click125", "yamaha-nmax", "yamaha-aerox", "honda-beat"].map((id) => (
            <BikeCard key={id} bike={getBike(id)!} />
          ))}
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="eyebrow text-brand-500!">Where to ride</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-black uppercase tracking-tight">Samal in a day</h2>
          <p className="mt-3 text-neutral-400 max-w-xl">Ride times from our Babak shop. Roads are paved and the island loop is easy on any of our scooters.</p>
          <div className="mt-8 grid gap-px bg-white/10 rounded-3xl overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
            {spots.map(([name, desc, time]) => (
              <div key={name} className="bg-ink p-6">
                <p className="text-brand-500 text-xs font-bold uppercase tracking-wider">{time}</p>
                <h3 className="mt-2 font-black text-lg">{name}</h3>
                <p className="mt-1 text-sm text-neutral-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-[2rem] bg-brand-600 text-white p-8 sm:p-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight">Ferry booked?</h2>
            <p className="mt-2 text-white/80">Reserve your scooter now and it will be waiting at the wharf.</p>
          </div>
          <Link href="/bikes" className="btn bg-white text-ink hover:bg-neutral-100 shrink-0">Book a scooter</Link>
        </div>
      </section>
    </>
  );
}
