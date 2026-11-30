"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cancelBooking, createBooking } from "@/lib/bookings";
import { isAdmin } from "@/lib/admin";

export type BookingFormState = { error?: string };

export async function bookAction(_prev: BookingFormState, form: FormData): Promise<BookingFormState> {
  const get = (k: string) => String(form.get(k) ?? "");
  const result = await createBooking({
    bikeId: get("bikeId"),
    startDate: get("startDate"),
    endDate: get("endDate"),
    name: get("name"),
    email: get("email"),
    phone: get("phone"),
    pickupLocation: get("pickupLocation"),
    pickupTime: get("pickupTime"),
    addons: form.getAll("addons").map(String),
  });
  if (!result.ok) return { error: result.error };
  revalidatePath(`/bikes/${result.booking.bikeId}`);
  revalidatePath("/admin");
  redirect(`/bookings/${result.booking.id}?new=1`);
}

// Customers cancel from their confirmation page. The booking reference is the "key", which is fine for a mock.
export async function cancelAction(form: FormData) {
  const id = String(form.get("id") ?? "");
  const bikeId = String(form.get("bikeId") ?? "");
  await cancelBooking(id);
  revalidatePath(`/bikes/${bikeId}`);
  revalidatePath("/admin");
  redirect(`/bookings/${id}`);
}

export async function adminCancelAction(form: FormData) {
  if (!(await isAdmin())) throw new Error("Not authorized");
  const id = String(form.get("id") ?? "");
  const bikeId = String(form.get("bikeId") ?? "");
  await cancelBooking(id);
  revalidatePath(`/bikes/${bikeId}`);
  revalidatePath("/admin");
}
