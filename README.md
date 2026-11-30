# MotoRent DVO

Mock scooter-rental website for Samal Island, Davao. Built with Next.js 15 (App Router), Tailwind CSS 4 and Postgres.

- 8 automatic scooters (Honda and Yamaha, 109–155cc) with a per-bike availability calendar
- Booking with pickup location and time, add-ons (extra helmet, rain gear, phone holder, top box) and live price breakdown
- Postgres exclusion constraint stops double-booking the same bike, even under simultaneous requests
- Customers can look up and cancel bookings by reference; staff see all bookings at `/admin`
- Pages: home, bikes, bike detail, booking confirmation, find my booking, FAQ, contact, admin

## Environment variables

| Name | What |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (Neon on Vercel). The `bookings` table is created automatically on first use. |
| `ADMIN_PASSWORD` | Password for `/admin` (username `admin`). Admin is disabled if unset. |

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in DATABASE_URL and ADMIN_PASSWORD
npm run dev
```

## Deploy on Vercel

1. Import this GitHub repo in Vercel.
2. In the project, open Storage → Create → Neon (Postgres). It adds `DATABASE_URL` automatically.
3. Add `ADMIN_PASSWORD` under Settings → Environment Variables, then redeploy.

## Note on photos

Bike photos are hot-linked from Honda Philippines and Yamaha Motor Philippines for this private mock only. Replace them with your own photos before making the site public.
