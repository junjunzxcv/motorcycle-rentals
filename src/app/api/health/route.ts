import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { clean, store } from "@/lib/store";

export const dynamic = "force-dynamic";

// Setup check: which settings are present and whether the Google Sheet answers. Never returns secret values.
export async function GET() {
  const env = {
    SHEETS_API_URL: !!process.env.SHEETS_API_URL,
    SHEETS_API_SECRET: !!process.env.SHEETS_API_SECRET,
    ADMIN_PASSWORD: !!process.env.ADMIN_PASSWORD,
  };
  const url = clean(process.env.SHEETS_API_URL);
  const secret = clean(process.env.SHEETS_API_SECRET);
  // Safe to show: the URL is useless without the secret, and only a short hash of the secret is shown.
  const secretInfo = { length: secret.length, sha256_first8: secret ? createHash("sha256").update(secret).digest("hex").slice(0, 8) : null, hadExtraCharacters: (process.env.SHEETS_API_SECRET ?? "") !== secret };
  const urlLooksRight = /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(url);
  let sheet: { ok: boolean; bookings?: number; error?: string };
  try {
    sheet = { ok: true, bookings: (await store().listBookings()).length };
  } catch (e) {
    sheet = { ok: false, error: (e as Error).message };
  }
  return NextResponse.json({ ok: env.SHEETS_API_URL && env.SHEETS_API_SECRET && sheet.ok, env, url, urlLooksRight, secretInfo, sheet });
}
