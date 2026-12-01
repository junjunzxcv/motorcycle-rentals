import "server-only";
import { randomBytes } from "crypto";
import { store, type BookingRow, type LeadRow, type UploadFile } from "./store";
import { bikes, getBike } from "./bikes";
import { addDays, daysInclusive, isISODate, todayPH } from "./dates";
import { getAddon, getPickup, isPickupTime, quote } from "./options";

export type Booking = {
  id: string;
  bikeId: string;
  startDate: string;
  endDate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupLocation: string;
  pickupTime: string;
  addons: string[];
  total: number;
  status: "confirmed" | "cancelled";
  createdAt: string;
  licenseNumber: string;
  licenseCountry: string;
  licenseExpiry: string;
  licenseFrontUrl: string;
  licenseBackUrl: string;
  contractUrls: string[];
};

export type Lead = {
  id: string;
  createdAt: string;
  name: string;
  contact: string;
  bikeId: string;
  startDate: string;
  endDate: string;
  message: string;
  status: string;
};

const toBooking = (r: BookingRow): Booking => ({
  id: r.id,
  bikeId: r.bike_id,
  startDate: r.start_date,
  endDate: r.end_date,
  customerName: r.customer_name,
  customerEmail: r.customer_email,
  customerPhone: r.customer_phone,
  pickupLocation: r.pickup_location,
  pickupTime: r.pickup_time,
  addons: r.addons ? r.addons.split(",").filter(Boolean) : [],
  total: Number(r.total) || 0,
  status: r.status === "cancelled" ? "cancelled" : "confirmed",
  createdAt: r.created_at,
  licenseNumber: r.license_number ?? "",
  licenseCountry: r.license_country ?? "",
  licenseExpiry: r.license_expiry ?? "",
  licenseFrontUrl: r.license_front_url ?? "",
  licenseBackUrl: r.license_back_url ?? "",
  contractUrls: r.contract_urls ? r.contract_urls.split("\n").filter(Boolean) : [],
});

const toLead = (r: LeadRow): Lead => ({
  id: r.id,
  createdAt: r.created_at,
  name: r.name,
  contact: r.contact,
  bikeId: r.bike_id,
  startDate: r.start_date,
  endDate: r.end_date,
  message: r.message,
  status: r.status || "new",
});

export const MAX_RENTAL_DAYS = 30;
export const MAX_ADVANCE_DAYS = 180;

const newId = (prefix: string) => prefix + randomBytes(4).toString("hex").toUpperCase();

async function confirmedUpcoming(): Promise<Booking[]> {
  const today = todayPH();
  return (await store().listBookings()).map(toBooking).filter((b) => b.status === "confirmed" && b.endDate >= today);
}

export async function getBookedRanges(bikeId: string) {
  return (await confirmedUpcoming())
    .filter((b) => b.bikeId === bikeId)
    .map((b) => ({ start: b.startDate, end: b.endDate }))
    .sort((a, b) => a.start.localeCompare(b.start));
}

/** For each bike: is it free on the given range (default: today), and when is it next free? */
export async function getAvailability(start?: string, end?: string) {
  const today = todayPH();
  const s = start && isISODate(start) && start >= today ? start : today;
  const e = end && isISODate(end) && end >= s ? end : s;
  const upcoming = await confirmedUpcoming();
  const result: Record<string, { free: boolean; nextFree: string | null }> = {};
  for (const bike of bikes) {
    const mine = upcoming.filter((b) => b.bikeId === bike.id);
    const busy = (d: string) => mine.some((b) => b.startDate <= d && d <= b.endDate);
    const free = !mine.some((b) => b.startDate <= e && s <= b.endDate);
    let nextFree: string | null = null;
    if (!free) {
      for (let d = s, i = 0; i < MAX_ADVANCE_DAYS; d = addDays(d, 1), i++) if (!busy(d)) { nextFree = d; break; }
    }
    result[bike.id] = { free, nextFree };
  }
  return result;
}

export async function getBooking(id: string): Promise<Booking | null> {
  const row = (await store().listBookings()).find((r) => r.id === id);
  return row ? toBooking(row) : null;
}

export async function listBookings(): Promise<Booking[]> {
  return (await store().listBookings())
    .map(toBooking)
    .sort((a, b) =>
      a.status !== b.status ? (a.status === "confirmed" ? -1 : 1) : a.startDate.localeCompare(b.startDate)
    );
}

export type CreateInput = {
  bikeId: string;
  startDate: string;
  endDate: string;
  name: string;
  email: string;
  phone: string;
  pickupLocation: string;
  pickupTime: string;
  addons: string[];
  licenseNumber: string;
  licenseCountry: string;
  licenseExpiry: string;
  licenseFront: File | null;
  licenseBack: File | null;
};

export type CreateResult = { ok: true; booking: Booking } | { ok: false; error: string };

const PH_MOBILE = /^(\+?63|0)9\d{9}$/;
const INTL_PHONE = /^\+\d{8,15}$/;

export function validate(input: CreateInput): string | null {
  if (!getBike(input.bikeId)) return "That motorcycle does not exist.";
  if (!isISODate(input.startDate) || !isISODate(input.endDate)) return "Please pick valid pickup and return dates.";
  const today = todayPH();
  if (input.startDate < today) return "Pickup date can't be in the past.";
  if (input.endDate < input.startDate) return "Return date must be on or after the pickup date.";
  if (daysInclusive(input.startDate, input.endDate) > MAX_RENTAL_DAYS) return `Rentals can be at most ${MAX_RENTAL_DAYS} days.`;
  if (input.startDate > addDays(today, MAX_ADVANCE_DAYS)) return `Bookings open up to ${MAX_ADVANCE_DAYS} days ahead.`;
  if (input.name.trim().length < 2) return "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) return "Please enter a valid email address.";
  const phone = input.phone.replace(/[\s()-]/g, "");
  if (!PH_MOBILE.test(phone) && !INTL_PHONE.test(phone))
    return "Please enter a mobile number, e.g. 0917 123 4567 or +44 7700 900123.";
  if (!getPickup(input.pickupLocation)) return "Please choose a pickup location.";
  if (!isPickupTime(input.pickupTime)) return "Please choose a pickup time between 7 AM and 5 PM.";
  if (input.addons.some((a) => !getAddon(a))) return "Unknown add-on selected.";
  if (input.licenseNumber.trim().length < 4) return "Please enter your driver's license number.";
  if (input.licenseCountry.trim().length < 2) return "Please enter the country that issued your license.";
  if (!isISODate(input.licenseExpiry)) return "Please enter your license expiry date.";
  if (input.licenseExpiry < input.endDate) return "Your driver's license must be valid until your return date.";
  for (const [label, f] of [["front", input.licenseFront], ["back", input.licenseBack]] as const) {
    if (!f || f.size === 0) return `Please upload a photo of the ${label} of your driver's license.`;
    if (!f.type.startsWith("image/")) return `The ${label} of your license must be a photo (JPG or PNG).`;
    if (f.size > MAX_LICENSE_BYTES) return `The ${label} photo is too large. Please use a photo under 3 MB.`;
  }
  return null;
}

export const MAX_LICENSE_BYTES = 3 * 1024 * 1024;
export const MAX_CONTRACT_BYTES = 4 * 1024 * 1024; // all files in one upload, to stay under Vercel's request limit

export async function toUpload(f: File): Promise<UploadFile> {
  return { name: f.name || "file", type: f.type || "application/octet-stream", base64: Buffer.from(await f.arrayBuffer()).toString("base64") };
}

export async function createBooking(input: CreateInput): Promise<CreateResult> {
  const error = validate(input);
  if (error) return { ok: false, error };
  const bike = getBike(input.bikeId)!;
  const addons = [...new Set(input.addons)];
  const { total } = quote(bike.dailyRate, daysInclusive(input.startDate, input.endDate), input.pickupLocation, addons);
  const row: BookingRow = {
    id: newId("MR-"),
    bike_id: bike.id,
    start_date: input.startDate,
    end_date: input.endDate,
    customer_name: input.name.trim(),
    customer_email: input.email.trim(),
    customer_phone: input.phone.trim(),
    pickup_location: input.pickupLocation,
    pickup_time: input.pickupTime,
    addons: addons.join(","),
    total: String(total),
    status: "confirmed",
    created_at: new Date().toISOString(),
    license_number: input.licenseNumber.trim().toUpperCase(),
    license_country: input.licenseCountry.trim(),
    license_expiry: input.licenseExpiry,
  };
  const r = await store().createBooking(row, {
    licenseFront: await toUpload(input.licenseFront!),
    licenseBack: await toUpload(input.licenseBack!),
  });
  if (r === "overlap") return { ok: false, error: "Sorry, this bike was just booked for some of those dates. Please pick other dates." };
  return { ok: true, booking: toBooking(row) };
}

export async function addContractFiles(id: string, files: File[]): Promise<string | null> {
  const real = files.filter((f) => f.size > 0);
  if (real.length === 0) return "Choose at least one file.";
  if (real.reduce((n, f) => n + f.size, 0) > MAX_CONTRACT_BYTES) return "Files are too large. Upload under 4 MB at a time.";
  if (!(await getBooking(id))) return "Booking not found.";
  await store().addContractFiles(id, await Promise.all(real.map(toUpload)));
  return null;
}

export async function cancelBooking(id: string) {
  return store().cancelBooking(id);
}

export type LeadInput = { name: string; contact: string; bikeId: string; startDate: string; endDate: string; message: string };

export async function createLead(input: LeadInput): Promise<string | null> {
  if (input.name.trim().length < 2) return "Please enter your name.";
  if (input.contact.trim().length < 5) return "Please enter your WhatsApp, mobile number or email.";
  if (input.bikeId && !getBike(input.bikeId)) return "Unknown bike.";
  for (const d of [input.startDate, input.endDate]) if (d && !isISODate(d)) return "Please pick valid dates.";
  await store().createLead({
    id: newId("L-"),
    created_at: new Date().toISOString(),
    name: input.name.trim().slice(0, 100),
    contact: input.contact.trim().slice(0, 100),
    bike_id: input.bikeId,
    start_date: input.startDate,
    end_date: input.endDate,
    message: input.message.trim().slice(0, 1000),
    status: "new",
  });
  return null;
}

export async function listLeads(): Promise<Lead[]> {
  return (await store().listLeads()).map(toLead).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateLead(id: string, status: string) {
  if (!["new", "contacted", "booked", "lost"].includes(status)) return false;
  return store().updateLead(id, status);
}

/** Read helpers for pages: if the sheet can't be reached, log it and let the page render without live data. */
export async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<{ data: T; offline: boolean }> {
  try {
    return { data: await fn(), offline: false };
  } catch (e) {
    console.error("[store]", (e as Error).message);
    return { data: fallback, offline: true };
  }
}
