import { randomBytes } from "crypto";
import { ensureSchema, sql } from "./db";
import { getBike } from "./bikes";
import { daysInclusive, isISODate, todayPH, addDays } from "./dates";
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
};

type Row = {
  id: string;
  bike_id: string;
  start_date: string;
  end_date: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  pickup_location: string;
  pickup_time: string;
  addons: string[];
  total: number;
  status: "confirmed" | "cancelled";
  created_at: Date;
};

const toBooking = (r: Row): Booking => ({
  id: r.id,
  bikeId: r.bike_id,
  startDate: r.start_date,
  endDate: r.end_date,
  customerName: r.customer_name,
  customerEmail: r.customer_email,
  customerPhone: r.customer_phone,
  pickupLocation: r.pickup_location,
  pickupTime: r.pickup_time,
  addons: r.addons,
  total: r.total,
  status: r.status,
  createdAt: r.created_at.toISOString(),
});

// Return DATE columns as plain strings so there are no timezone shifts.
const cols = `id, bike_id, to_char(start_date, 'YYYY-MM-DD') AS start_date, to_char(end_date, 'YYYY-MM-DD') AS end_date,
  customer_name, customer_email, customer_phone, pickup_location, pickup_time, addons, total, status, created_at`;

export const MAX_RENTAL_DAYS = 30;
export const MAX_ADVANCE_DAYS = 180;

export async function getBookedRanges(bikeId: string): Promise<{ start: string; end: string }[]> {
  await ensureSchema();
  const rows = await sql()<{ start: string; end: string }[]>`
    SELECT to_char(start_date, 'YYYY-MM-DD') AS start, to_char(end_date, 'YYYY-MM-DD') AS "end"
    FROM bookings
    WHERE bike_id = ${bikeId} AND status = 'confirmed' AND end_date >= ${todayPH()}::date
    ORDER BY start_date`;
  return rows.map((r) => ({ start: r.start, end: r.end }));
}

export async function getBooking(id: string): Promise<Booking | null> {
  await ensureSchema();
  const rows = await sql().unsafe<Row[]>(`SELECT ${cols} FROM bookings WHERE id = $1`, [id]);
  return rows[0] ? toBooking(rows[0]) : null;
}

export async function listBookings(): Promise<Booking[]> {
  await ensureSchema();
  const rows = await sql().unsafe<Row[]>(
    `SELECT ${cols} FROM bookings ORDER BY (status = 'confirmed') DESC, start_date ASC, created_at DESC LIMIT 500`
  );
  return rows.map(toBooking);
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
};

export type CreateResult = { ok: true; booking: Booking } | { ok: false; error: string };

export function validate(input: CreateInput): string | null {
  const bike = getBike(input.bikeId);
  if (!bike) return "That motorcycle does not exist.";
  if (!isISODate(input.startDate) || !isISODate(input.endDate)) return "Please pick valid pickup and return dates.";
  const today = todayPH();
  if (input.startDate < today) return "Pickup date can't be in the past.";
  if (input.endDate < input.startDate) return "Return date must be on or after the pickup date.";
  if (daysInclusive(input.startDate, input.endDate) > MAX_RENTAL_DAYS)
    return `Rentals can be at most ${MAX_RENTAL_DAYS} days.`;
  if (input.startDate > addDays(today, MAX_ADVANCE_DAYS))
    return `Bookings open up to ${MAX_ADVANCE_DAYS} days ahead.`;
  if (input.name.trim().length < 2) return "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) return "Please enter a valid email address.";
  if (!/^(\+?63|0)9\d{9}$/.test(input.phone.replace(/[\s-]/g, "")))
    return "Please enter a valid PH mobile number, e.g. 0917 123 4567.";
  if (!getPickup(input.pickupLocation)) return "Please choose a pickup location.";
  if (!isPickupTime(input.pickupTime)) return "Please choose a pickup time between 7 AM and 5 PM.";
  if (input.addons.some((a) => !getAddon(a))) return "Unknown add-on selected.";
  return null;
}

export async function createBooking(input: CreateInput): Promise<CreateResult> {
  const error = validate(input);
  if (error) return { ok: false, error };
  const bike = getBike(input.bikeId)!;
  await ensureSchema();
  const id = "MR-" + randomBytes(4).toString("hex").toUpperCase();
  const addons = [...new Set(input.addons)];
  const { total } = quote(bike.dailyRate, daysInclusive(input.startDate, input.endDate), input.pickupLocation, addons);
  try {
    const rows = await sql().unsafe<Row[]>(
      `INSERT INTO bookings (id, bike_id, start_date, end_date, customer_name, customer_email, customer_phone,
         pickup_location, pickup_time, addons, total)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING ${cols}`,
      [id, bike.id, input.startDate, input.endDate, input.name.trim(), input.email.trim(), input.phone.trim(),
       input.pickupLocation, input.pickupTime, addons, total]
    );
    return { ok: true, booking: toBooking(rows[0]) };
  } catch (e) {
    if ((e as { code?: string }).code === "23P01") {
      return { ok: false, error: "Sorry, this bike was just booked for some of those dates. Please pick other dates." };
    }
    throw e;
  }
}

export async function cancelBooking(id: string): Promise<boolean> {
  await ensureSchema();
  const rows = await sql()`UPDATE bookings SET status = 'cancelled' WHERE id = ${id} AND status = 'confirmed' RETURNING id`;
  return rows.length > 0;
}
