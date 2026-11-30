// Sample reviews for the mock site.
const reviews = [
  { name: "Hannah, UK", text: "They were waiting at Caliclic Wharf with the Click when our ferry landed. Whole thing took five minutes.", bike: "Honda Click125" },
  { name: "Marco & Jess, Manila", text: "Booked the NMAX the night before. Super comfy for two people on the ride to Kaputian.", bike: "Yamaha NMAX" },
  { name: "Daniel, Australia", text: "Clear prices, no surprise fees, and the rain gear add-on saved us during an afternoon storm.", bike: "Yamaha Aerox" },
];

export default function Testimonials() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {reviews.map((r, i) => (
        <figure key={r.name} data-reveal style={{ "--d": `${i * 120}ms` } as React.CSSProperties} className="rounded-3xl border border-neutral-200 p-6 bg-white">
          <div className="text-brand-600 tracking-widest" aria-label="5 out of 5 stars">★★★★★</div>
          <blockquote className="mt-3 text-lg font-semibold leading-snug">“{r.text}”</blockquote>
          <figcaption className="mt-4 text-sm text-neutral-500">{r.name} · rode the {r.bike}</figcaption>
        </figure>
      ))}
    </div>
  );
}
