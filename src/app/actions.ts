"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { addContractFiles, cancelBooking, createBooking, createLead, updateLead } from "@/lib/bookings";
import { isAdmin } from "@/lib/admin";

export type BookingFormState = { error?: string };
export type LeadFormState = { error?: string; done?: boolean };

const str = (form: FormData, k: string) => String(form.get(k) ?? "");

const OFFLINE = "We couldn't save that right now. Please message us on WhatsApp and we'll book it for you.";

export async function bookAction(_prev: BookingFormState, form: FormData): Promise<BookingFormState> {
  let result: Awaited<ReturnType<typeof createBooking>>;
  try {
    result = await createBooking({
    bikeId: str(form, "bikeId"),
    startDate: str(form, "startDate"),
    endDate: str(form, "endDate"),
    name: str(form, "name"),
    email: str(form, "email"),
    phone: str(form, "phone"),
    pickupLocation: str(form, "pickupLocation"),
    pickupTime: str(form, "pickupTime"),
    addons: form.getAll("addons").map(String),
    licenseNumber: str(form, "licenseNumber"),
    licenseCountry: str(form, "licenseCountry"),
    licenseExpiry: str(form, "licenseExpiry"),
    licenseFront: form.get("licenseFront") as File | null,
    licenseBack: form.get("licenseBack") as File | null,
  });
  } catch (e) {
    console.error("[book]", (e as Error).message);
    return { error: OFFLINE };
  }
  if (!result.ok) return { error: result.error };
  revalidatePath("/", "layout");
  redirect(`/bookings/${result.booking.id}?new=1`);
}

export async function leadAction(_prev: LeadFormState, form: FormData): Promise<LeadFormState> {
  if (str(form, "website")) return { done: true }; // honeypot for bots
  let error: string | null;
  try {
    error = await createLead({
    name: str(form, "name"),
    contact: str(form, "contact"),
    bikeId: str(form, "bikeId"),
    startDate: str(form, "startDate"),
    endDate: str(form, "endDate"),
    message: str(form, "message"),
  });
  } catch (e) {
    console.error("[lead]", (e as Error).message);
    return { error: OFFLINE };
  }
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

export type UploadState = { error?: string; done?: number };

export async function adminContractAction(_prev: UploadState, form: FormData): Promise<UploadState> {
  if (!(await isAdmin())) return { error: "Not authorized. Reload the page and sign in again." };
  const id = str(form, "id");
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  try {
    const error = await addContractFiles(id, files);
    if (error) return { error };
  } catch (e) {
    console.error("[contract]", (e as Error).message);
    return { error: "Upload failed. Check the Google Sheet connection at /api/health and try again." };
  }
  revalidatePath(`/admin/bookings/${id}`);
  return { done: files.length };
}
