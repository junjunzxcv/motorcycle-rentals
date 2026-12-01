# MotoRent DVO

Mock scooter-rental website for Samal Island, Davao. Built with Next.js 15 (App Router) and Tailwind CSS 4, with a Google Sheet as the database.

- 8 automatic scooters (Honda and Yamaha, 109–155cc) with a per-bike availability calendar
- Booking with pickup location and time, add-ons (extra helmet, rain gear, phone holder, top box) and live price breakdown
- Google Sheet database; the Apps Script lock stops double-booking the same bike
- Lead capture: quick date search, availability badges, long-stay discounts, inquiry form with a 24-hour hold offer, WhatsApp button
- Customers can look up and cancel bookings by reference; staff see all bookings at `/admin`
- Driver's license photos and details required at booking; staff upload contracts per booking; all files saved to Google Drive
- Pages: home, bikes, bike detail, booking confirmation, find my booking, FAQ, contact, admin

## Database: Google Sheets

Bookings and inquiries (leads) are stored in a Google Sheet with two tabs, `Bookings` and `Leads`.
The site talks to the sheet through a small Google Apps Script web app (`apps-script/Code.gs`).
The script takes a lock on every write and rejects overlapping bookings, so the same bike can't be double-booked.

### One-time setup (about 2 minutes)

1. Open the spreadsheet → **Extensions → Apps Script**.
2. Delete the sample code, paste in everything from `apps-script/Code.gs`, and save.
3. **Project Settings (gear icon) → Script properties → Add property**: name `SECRET`, value a long random string. Save.
4. **Deploy → New deployment → Select type: Web app**. Execute as **Me**, who has access **Anyone**. Click Deploy and allow access.
5. Copy the **Web app URL** (ends in `/exec`).

If you change `Code.gs` later, use **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy** so the URL stays the same.

### Files in Google Drive

- Customers must upload the front and back of their driver's license when booking, plus license number, issuing country and expiry date (must be valid through the return date).
- Staff upload signed contracts and agreements (photos or any file type) on each booking's staff page at `/admin/bookings/<ref>`.
- Files are saved privately in your Drive under **MotoRent DVO / Driver licenses** and **MotoRent DVO / Contracts**; the sheet stores their links.
- Photos are resized in the browser before upload. Each upload must be under about 4 MB (Vercel's request limit).
- The first time, run the `setup` function once in the Apps Script editor so Google asks for Drive permission.

## Environment variables

| Name | What |
| --- | --- |
| `SHEETS_API_URL` | The Apps Script web app URL from step 5. |
| `SHEETS_API_SECRET` | The same `SECRET` value from step 3. |
| `ADMIN_PASSWORD` | Password for `/admin` (username `admin`). Admin is disabled if unset. |

Without `SHEETS_API_URL`, local development stores data in `.data/db.json` instead.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in values, or leave SHEETS_API_URL out to use the local JSON file
npm run dev
```

## Deploy on Vercel

1. Import this GitHub repo in Vercel (framework preset: Next.js).
2. Add the three environment variables above under Settings → Environment Variables.
3. Deploy. Every push to `main` redeploys automatically.

## Note on photos

Bike photos are hot-linked from Honda Philippines and Yamaha Motor Philippines for this private mock only. Replace them with your own photos before making the site public.
