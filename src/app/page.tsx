/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import BikeCard from "@/components/BikeCard";
import LeadForm from "@/components/LeadForm";
import QuickSearch from "@/components/QuickSearch";
import Testimonials from "@/components/Testimonials";
import TrustBar from "@/components/TrustBar";
import { bikes, getBike, peso } from "@/lib/bikes";
import { getAvailability, safe } from "@/lib/bookings";
import { todayPH } from "@/lib/dates";

export const dynamic = "force-dynamic";

const steps = [
  ["Pick dates", "Choose when you land and leave. We only show bikes that are free."],
  ["Choose a bike", "Light 110cc commuters to comfy 155cc tourers, all automatic."],
  ["Meet us at the wharf", "Step off the ferry, sign, ride. Pay when you pick up."],
];

const spots = [
  ["Hagimit Falls", "Cascading pools in Peñaplata", "25 min"],
  ["Monfort Bat Sanctuary", "World's largest colony of fruit bats", "35 min"],
  ["Kaputian Beach", "Long white-sand public beach", "50 min"],
  ["Vanishing Island", "Sandbar that disappears at high tide", "Boat from Babak"],
];

export default async function Home() {
  const today = todayPH();
  const hero = getBike("yamaha-nmax")!;
  const cheapest = Math.min(...bikes.map((b) => b.dailyRate));
  const { data: avail, offline } = await safe(getAvailability, null);
  const freeToday = avail ? Object.values(avail).filter((a) => a.free).length : 0;

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 right-[-10%] h-[520px] w-[520px] rounded-full bg-brand-50 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 pt-8 pb-12 sm:pt-14 sm:pb-16 grid gap-6 md:grid-cols-[1.05fr_1fr] md:items-center">
          <div>
            <p className="eyebrow anim-rise inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> {offline ? `${bikes.length} automatic scooters` : `${freeToday} of ${bikes.length} scooters free today`}
            </p>
            <h1 className="mt-5 text-[13vw] sm:text-7xl lg:text-8xl font-black tracking-tighter leading-[0.88] uppercase">
              <span className="block anim-rise" style={{ animationDelay: "80ms" }}>Ride</span>
              <span className="block anim-rise text-outline" style={{ animationDelay: "160ms" }}>Samal</span>
              <span className="block anim-rise text-brand-600" style={{ animationDelay: "240ms" }}>your way.</span>
            </h1>
            <p className="mt-5 text-lg text-neutral-600 max-w-md anim-rise" style={{ animationDelay: "320ms" }}>
              Automatic scooters waiting at the ferry wharf. From <b className="text-ink">{peso(cheapest)}/day</b>, pay on pickup, cancel free.
            </p>
          </div>
          <div className="relative min-h-[240px] order-last md:order-none">
            <div className="absolute inset-x-[8%] top-[14%] bottom-[6%] rounded-[3rem] bg-brand-600 -rotate-6 anim-rise" style={{ animationDelay: "100ms" }} aria-hidden />
            <div className="absolute left-[4%] right-[4%] bottom-[10%] h-2 rounded-full overflow-hidden opacity-70 anim-road" aria-hidden />
            <img src={hero.image} alt={`${hero.brand} ${hero.model}`} className="relative w-full drop-shadow-[0_30px_30px_rgb(0_0_0/0.3)] anim-ride-in" />
            <div className="absolute right-2 top-4 sm:right-0 rounded-2xl bg-white px-4 py-3 shadow-xl anim-float">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">{hero.model}</p>
              <p className="font-black text-brand-600">{peso(hero.dailyRate)}<span className="text-xs text-neutral-500 font-semibold">/day</span></p>
            </div>
          </div>
          <div className="md:col-span-2 anim-rise" style={{ animationDelay: "420ms" }}>
            <QuickSearch today={today} />
            <p className="mt-3 text-sm text-neutral-500 flex flex-wrap gap-x-5 gap-y-1">
              <span>✓ Free cancellation</span><span>✓ Pay on pickup</span><span>✓ Helmet included</span><span>✓ 10% off 3+ days</span>
            </p>
          </div>
        </div>
      </section>

      <TrustBar />

      {/* FLEET */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="flex items-end justify-between gap-4 mb-8" data-reveal>
          <div>
            <p className="eyebrow">The fleet</p>
            <h2 className="mt-2 text-4xl sm:text-5xl font-black uppercase tracking-tighter">Pick your ride</h2>
          </div>
          <Link href="/bikes" className="text-sm font-bold hover:text-brand-600 shrink-0">All {bikes.length} bikes →</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {["honda-click125", "yamaha-nmax", "yamaha-aerox", "honda-beat"].map((id, i) => (
            <BikeCard key={id} bike={getBike(id)!} avail={avail?.[id]} delay={i * 90} />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-neutral-200 bg-neutral-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <p className="eyebrow" data-reveal>How it works</p>
          <h2 className="mt-2 text-4xl sm:text-5xl font-black uppercase tracking-tighter" data-reveal>Ferry to freedom<br />in 3 steps</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map(([t, d], i) => (
              <li key={t} data-reveal style={{ "--d": `${i * 120}ms` } as React.CSSProperties} className="relative">
                <span className="text-7xl font-black text-outline leading-none">0{i + 1}</span>
                <h3 className="mt-2 font-black text-xl uppercase tracking-tight">{t}</h3>
                <p className="mt-1 text-neutral-600">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8" data-reveal>
          <div>
            <p className="eyebrow">Riders say</p>
            <h2 className="mt-2 text-4xl sm:text-5xl font-black uppercase tracking-tighter">Easy as island time</h2>
          </div>
          <p className="text-sm text-neutral-500"><b className="text-ink text-2xl font-black">4.9</b> / 5 average</p>
        </div>
        <Testimonials />
      </section>

      {/* SPOTS */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <p className="eyebrow text-brand-500!" data-reveal>Where to ride</p>
          <h2 className="mt-2 text-4xl sm:text-5xl font-black uppercase tracking-tighter" data-reveal>Samal in a day</h2>
          <p className="mt-3 text-neutral-400 max-w-xl" data-reveal>Ride times from our Babak shop. Roads are paved and the island loop is easy on any of our scooters.</p>
          <div className="mt-10 grid gap-px bg-white/10 rounded-3xl overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
            {spots.map(([name, desc, time], i) => (
              <div key={name} data-reveal style={{ "--d": `${i * 100}ms` } as React.CSSProperties} className="group bg-ink p-6 hover:bg-brand-600 transition-colors duration-300">
                <p className="text-brand-500 group-hover:text-white text-xs font-bold uppercase tracking-wider">{time}</p>
                <h3 className="mt-2 font-black text-lg">{name}</h3>
                <p className="mt-1 text-sm text-neutral-400 group-hover:text-white/80">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LEAD CAPTURE */}
      <section id="ask" className="mx-auto max-w-6xl px-4 py-16 sm:py-20 grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-start">
        <div data-reveal>
          <p className="eyebrow">Not sure yet?</p>
          <h2 className="mt-2 text-4xl sm:text-5xl font-black uppercase tracking-tighter">Ask a local</h2>
          <p className="mt-3 text-neutral-600">Tell us your dates and who&apos;s riding. We&apos;ll recommend a bike, hold it for you for 24 hours, and send a link to confirm.</p>
          <ul className="mt-6 space-y-2 text-sm font-semibold">
            <li>✓ Reply within the hour, 7 AM – 6 PM</li>
            <li>✓ Free 24-hour hold, no payment</li>
            <li>✓ Tips on routes, ferries and fuel stops</li>
          </ul>
        </div>
        <div data-reveal style={{ "--d": "120ms" } as React.CSSProperties} className="rounded-3xl border border-neutral-200 p-5 sm:p-7">
          <LeadForm />
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div data-reveal className="relative overflow-hidden rounded-[2rem] bg-brand-600 text-white p-8 sm:p-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[28px] border-white/10" aria-hidden />
          <div className="relative">
            <h2 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter">Ferry booked?</h2>
            <p className="mt-2 text-white/80">Reserve your scooter now and it will be waiting at the wharf.</p>
          </div>
          <Link href="/bikes" className="relative btn btn-shine bg-white text-ink hover:bg-neutral-100 shrink-0 text-base px-8 py-4">Book a scooter →</Link>
        </div>
      </section>
    </>
  );
}
