// Booking extras for the Samal Island shop. Shared by the booking form (client) and the server, which recomputes totals.

export type PickupLocation = { id: string; label: string; note: string; fee: number };
export type Addon = { id: string; label: string; note: string; perDay: number };

export const SHOP = {
  name: "MotoRent DVO",
  area: "Island Garden City of Samal",
  address: "Purok 3, Babak District, Samal Island, Davao del Norte",
  phone: "0917 000 0000",
  whatsapp: "639170000000", // placeholder, international format without +
  email: "hello@motorent-dvo.example",
  hours: "Daily, 7:00 AM – 6:00 PM",
};

export const pickupLocations: PickupLocation[] = [
  { id: "shop", label: "MotoRent shop, Babak", note: "5 min from Caliclic Wharf", fee: 0 },
  { id: "wharf", label: "Caliclic Wharf, Babak", note: "Meet us as you get off the ferry", fee: 0 },
  { id: "resort", label: "Your resort on Samal", note: "We deliver and collect", fee: 250 },
  { id: "davao", label: "Davao City (Sta. Ana Wharf)", note: "Ride across on the RoRo with us", fee: 500 },
];

export const pickupTimes = Array.from({ length: 11 }, (_, i) => {
  const h = 7 + i;
  const label = `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? "PM" : "AM"}`;
  return { value: `${String(h).padStart(2, "0")}:00`, label };
});

export const addons: Addon[] = [
  { id: "helmet", label: "Extra helmet", note: "For your passenger", perDay: 50 },
  { id: "rain", label: "Rain gear", note: "Jacket and pants", perDay: 50 },
  { id: "phone", label: "Phone holder", note: "Handlebar mount with charger", perDay: 30 },
  { id: "topbox", label: "Top box", note: "Lockable rear storage", perDay: 80 },
];

export function getPickup(id: string) {
  return pickupLocations.find((p) => p.id === id);
}
export function getAddon(id: string) {
  return addons.find((a) => a.id === id);
}
export function isPickupTime(v: string) {
  return pickupTimes.some((t) => t.value === v);
}
export function timeLabel(v: string) {
  return pickupTimes.find((t) => t.value === v)?.label ?? v;
}

// Longer rentals get a discount on the bike rate (not on add-ons or delivery).
export const discountTiers = [
  { minDays: 7, pct: 15 },
  { minDays: 3, pct: 10 },
];
export function discountPct(days: number) {
  return discountTiers.find((t) => days >= t.minDays)?.pct ?? 0;
}

export type Quote = {
  days: number;
  rental: number;
  discount: number;
  addonsTotal: number;
  delivery: number;
  total: number;
  lines: { label: string; amount: number }[];
};

export function quote(dailyRate: number, days: number, pickupId: string, addonIds: string[]): Quote {
  const rental = dailyRate * days;
  const pct = discountPct(days);
  const discount = Math.round((rental * pct) / 100);
  const chosen = addonIds.map(getAddon).filter((a): a is Addon => !!a);
  const addonsTotal = chosen.reduce((s, a) => s + a.perDay * days, 0);
  const delivery = getPickup(pickupId)?.fee ?? 0;
  const lines = [
    { label: `Rental · ${days} day${days > 1 ? "s" : ""} × ₱${dailyRate.toLocaleString("en-PH")}`, amount: rental },
    ...(discount ? [{ label: `Long-stay discount · ${pct}% off`, amount: -discount }] : []),
    ...chosen.map((a) => ({ label: `${a.label} · ${days} day${days > 1 ? "s" : ""}`, amount: a.perDay * days })),
    ...(delivery ? [{ label: `Delivery · ${getPickup(pickupId)!.label}`, amount: delivery }] : []),
  ];
  return { days, rental, discount, addonsTotal, delivery, total: rental - discount + addonsTotal + delivery, lines };
}
