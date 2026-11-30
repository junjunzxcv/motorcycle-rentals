const items = ["Free cancellation", "Pay on pickup", "No hidden fees", "Helmet included", "Wharf pickup", "10% off 3+ days", "15% off 7+ days", "Reply within the hour"];

export default function TrustBar() {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden bg-brand-600 text-white py-3 select-none" aria-label={items.join(", ")}>
      <div className="flex w-max anim-marquee" aria-hidden>
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-6 px-6 text-sm font-black uppercase tracking-wider whitespace-nowrap">
            {t}<span className="text-white/50">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
