"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cancelBooking, createBooking, createLead, updateLead } from "@/lib/bookings";
import { isAdmin } from "@/lib/admin";

export type BookingFormState = { error?: string };
export type LeadFormState = { error?: string; done?: boolean };

const str = (form: FormData, k: string) => String(form.get(k) ?? "");

export async function bookAction(_prev: BookingFormState, form: FormData): Promise<BookingFormState> {
  const result = await createBooking({
    bikeId: str(form, "bikeId"),
    startDate: str(form, "startDate"),
    endDate: str(form, "endDate"),
    name: str(form, "name"),
    email: str(form, "email"),
    phone: str(form, "phone"),
    pickupLocation: str(form, "pickupLocation"),
    pickupTime: str(form, "pickupTime"),
    addons: form.getAll("addons").map(String),
  });
  if (!result.ok) return { error: result.error };
  revalidatePath("/", "layout");
  redirect(`/bookings/${result.booking.id}?new=1`);
}

export async function leadAction(_prev: LeadFormState, form: FormData): Promise<LeadFormState> {
  if (str(form, "website")) return { done: true }; // honeypot for bots
  const error = await createLead({
    name: str(form, "name"),
    contact: str(form, "contact"),
    bikeId: str(form, "bikeId"),
    startDate: str(form, "startDate"),
    endDate: str(form, "endDate"),
    message: str(form, "message"),
  });
  if (error) return { error };
  revalidatePath("/admin");
  return { done: true };
}

// Customers cancel from their confirmation page. The booking reference is the "key", which is fine for a mock.
export async function cancelAction(form: FormData) {
  const id = str(form, "id");
  await cancelBooking(id);
  revalidatePath("/", "layout");
  redirect(`/bookings/${id}`);
}

export async function adminCancelAction(form: FormData) {
  if (!(await isAdmin())) throw new Error("Not authorized");
  await cancelBooking(str(form, "id"));
  revalidatePath("/", "layout");
}

export async function adminLeadStatusAction(form: FormData) {
  if (!(await isAdmin())) throw new Error("Not authorized");
  await updateLead(str(form, "id"), str(form, "status"));
  revalidatePath("/admin");
}
