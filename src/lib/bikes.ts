// Mock fleet. Specs and SRP come from the Honda PH and Yamaha PH websites (Dec 2026).
// Images are hot-linked from the manufacturers for this private mock only.
// Replace them with your own photos before making the site public.

export type Bike = {
  id: string;
  brand: "Honda" | "Yamaha";
  model: string;
  category: "Commuter" | "Premium" | "Sport";
  displacementCc: number;
  dailyRate: number; // PHP per day (mock rental price)
  deposit: number; // PHP security deposit (mock)
  srp: number; // manufacturer's suggested retail price, PHP
  fuelTankL: number;
  seatHeightMm: number;
  weightKg: number;
  color: string;
  image: string;
  source: string;
  blurb: string;
};

export const bikes: Bike[] = [
  {
    id: "honda-navi",
    brand: "Honda",
    model: "NAVi",
    category: "Commuter",
    displacementCc: 109,
    dailyRate: 350,
    deposit: 2000,
    srp: 59000,
    fuelTankL: 3.5,
    seatHeightMm: 762,
    weightKg: 104,
    color: "Ranger Green",
    image:
      "https://images.ctfassets.net/p4ab844it03t/7ciGzEu54iLJH1iKOJy0I6/6426f9baf8ce6d67421fdb0c609ac33e/NAVI_RANGER_GREEN__33_.png?w=900&fm=webp&q=80",
    source: "https://www.hondaph.com/motorcycle/honda-navi",
    blurb: "Quirky mini-bike with a front storage box. Easy and fun for short city trips.",
  },
  {
    id: "honda-beat",
    brand: "Honda",
    model: "BeAT (Premium)",
    category: "Commuter",
    displacementCc: 110,
    dailyRate: 400,
    deposit: 2000,
    srp: 74700,
    fuelTankL: 4.2,
    seatHeightMm: 742,
    weightKg: 89,
    color: "Pearl Arctic White",
    image:
      "https://images.ctfassets.net/p4ab844it03t/4ipfTDK3Wza8nHtxWcb3Df/04f03d6e4dc75f540b68a01b6da42f5d/BEAT_PEARL_ARCTIC_WHITE__33_.png?w=900&fm=webp&q=80",
    source: "https://www.hondaph.com/motorcycle/beat-premium",
    blurb: "The lightest bike in the fleet. Fuel-sipping and perfect for first-time renters.",
  },
  {
    id: "yamaha-mio-i125",
    brand: "Yamaha",
    model: "Mio i125",
    category: "Commuter",
    displacementCc: 125,
    dailyRate: 450,
    deposit: 2000,
    srp: 75900,
    fuelTankL: 4.2,
    seatHeightMm: 750,
    weightKg: 92,
    color: "Matte White",
    image:
      "https://yamaha-storage.s3.ap-southeast-1.amazonaws.com/production/vehicles/mio-i125/color-variation/2026030508410769a941a3a7aff.webp",
    source: "https://www.yamaha-motor.com.ph/motorcycles/personal-commuter/mio-series/mio-i125",
    blurb: "A Filipino favorite. Light, nimble and easy on fuel for daily errands.",
  },
  {
    id: "honda-click125",
    brand: "Honda",
    model: "Click125",
    category: "Commuter",
    displacementCc: 125,
    dailyRate: 500,
    deposit: 2500,
    srp: 83000,
    fuelTankL: 5.5,
    seatHeightMm: 769,
    weightKg: 111,
    color: "Pearl Arctic White",
    image:
      "https://images.ctfassets.net/p4ab844it03t/7qHsxJMecqlswrBNX7v0jV/b71d20109195b3e7691842381aab7e61/click125_standard_PEARL_ARCTIC_WHITE__33_.png?w=900&fm=webp&q=80",
    source: "https://www.hondaph.com/motorcycle/click125-standard",
    blurb: "Sporty, roomy under-seat storage and a bigger tank for full-day rides.",
  },
  {
    id: "yamaha-mio-gravis",
    brand: "Yamaha",
    model: "Mio Gravis",
    category: "Commuter",
    displacementCc: 125,
    dailyRate: 500,
    deposit: 2500,
    srp: 84900,
    fuelTankL: 4.2,
    seatHeightMm: 780,
    weightKg: 102,
    color: "Matte Brown",
    image:
      "https://yamaha-storage.s3.ap-southeast-1.amazonaws.com/production/vehicles/mio-gravis/color-variation/20250801010319688c1257efc00.webp",
    source: "https://www.yamaha-motor.com.ph/motorcycles/personal-commuter/mio-series/mio-gravis",
    blurb: "Bold styling with a comfortable upright seat for relaxed cruising.",
  },
  {
    id: "honda-giorno",
    brand: "Honda",
    model: "Giorno+",
    category: "Premium",
    displacementCc: 125,
    dailyRate: 650,
    deposit: 3000,
    srp: 106000,
    fuelTankL: 5.4,
    seatHeightMm: 780,
    weightKg: 116,
    color: "White",
    image:
      "https://images.ctfassets.net/p4ab844it03t/1u78qodbOzka9J0WLn7nWG/bc85cb420496b9efb9bb1dbfe7799369/Giorno_White__02_.png?w=900&fm=webp&q=80",
    source: "https://www.hondaph.com/motorcycle/giorno",
    blurb: "Retro-styled premium scooter. Great for photos and slow scenic rides.",
  },
  {
    id: "yamaha-aerox",
    brand: "Yamaha",
    model: "Aerox",
    category: "Sport",
    displacementCc: 155,
    dailyRate: 800,
    deposit: 4000,
    srp: 133900,
    fuelTankL: 5.5,
    seatHeightMm: 790,
    weightKg: 124,
    color: "Race Blu",
    image:
      "https://yamaha-storage.s3.ap-southeast-1.amazonaws.com/production/vehicles/aerox/color-variation/20250731085417688b2f390d874.webp",
    source: "https://www.yamaha-motor.com.ph/motorcycles/personal-commuter/on-road/aerox",
    blurb: "Sport scooter with punchy 155cc power for highway and out-of-town trips.",
  },
  {
    id: "yamaha-nmax",
    brand: "Yamaha",
    model: "NMAX Tech Max",
    category: "Premium",
    displacementCc: 155,
    dailyRate: 900,
    deposit: 5000,
    srp: 178400,
    fuelTankL: 7.1,
    seatHeightMm: 770,
    weightKg: 135,
    color: "Ceramic Gray",
    image:
      "https://yamaha-storage.s3.ap-southeast-1.amazonaws.com/production/vehicles/nmax-tech-max/color-variation/20260220103434699838ba83e8f.webp",
    source: "https://www.yamaha-motor.com.ph/motorcycles/personal-commuter/max-series/nmax-tech-max",
    blurb: "The comfiest long-distance tourer in the fleet, with the biggest fuel tank.",
  },
];

export function getBike(id: string): Bike | undefined {
  return bikes.find((b) => b.id === id);
}

export const peso = (n: number) =>
  (n < 0 ? "−₱" : "₱") + Math.abs(n).toLocaleString("en-PH", { maximumFractionDigits: 0 });
