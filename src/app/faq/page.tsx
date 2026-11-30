import Link from "next/link";
import { SHOP, pickupLocations } from "@/lib/options";

export const metadata = { title: "FAQ — MotoRent DVO" };

const faqs: [string, React.ReactNode][] = [
  ["Can I rent with a foreign driver's license?", "Yes. Visitors can drive in the Philippines with a valid foreign license for up to 90 days from arrival. An International Driving Permit is recommended but not required by us."],
  ["How do I get to Samal from Davao City?", "Take a RoRo or pump boat from Sta. Ana Wharf or Sasa to Caliclic Wharf in Babak. The crossing takes about 15 minutes. Choose “Caliclic Wharf” as your pickup and we'll meet you there."],
  ["How do pickup and delivery work?", <>We have {pickupLocations.length} options: our Babak shop and Caliclic Wharf are free, delivery to your Samal resort is +₱250, and Davao City pickup is +₱500. Pickups run 7 AM to 5 PM; please return by 6 PM.</>],
  ["What's included?", "A helmet, enough fuel to get you to the nearest station, basic roadside help by phone, and a simple island map."],
  ["How much is the deposit?", "It depends on the bike, from ₱2,000 for our commuter scooters to ₱5,000 for the NMAX. Pay it in cash or GCash and get it back when you return the bike undamaged."],
  ["How is the rental price counted?", "Per calendar day, counting both your pickup and return days. A same-day rental is one day."],
  ["Can I cancel?", <>Yes, free of charge until the day before pickup. Open <Link href="/bookings" className="underline">My booking</Link>, enter your reference and tap Cancel.</>],
  ["Can I take the scooter to Davao City or Talikud Island?", "Davao City is fine if you tell us first. Talikud Island isn't allowed because the pump boats can't safely carry scooters."],
  ["What if it rains?", "Add rain gear when booking (₱50/day). Roads on Samal get slippery, so slow down on the hilly parts near Kaputian."],
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <p className="eyebrow">Good to know</p>
      <h1 className="mt-2 text-4xl sm:text-5xl font-black uppercase tracking-tight">FAQ</h1>
      <div className="mt-8 divide-y divide-neutral-200 border-y border-neutral-200">
        {faqs.map(([q, a]) => (
          <details key={q} className="group py-5">
            <summary className="list-none cursor-pointer flex items-center justify-between gap-4 font-bold text-lg">
              {q}
              <span className="h-8 w-8 shrink-0 rounded-full border border-neutral-300 flex items-center justify-center text-brand-600 transition group-open:rotate-45">+</span>
            </summary>
            <div className="mt-3 text-neutral-600 leading-relaxed">{a}</div>
          </details>
        ))}
      </div>
      <p className="mt-8 text-neutral-600">Still have a question? <Link href="/contact" className="font-bold text-brand-600">Contact us</Link> or text {SHOP.phone}.</p>
    </div>
  );
}
