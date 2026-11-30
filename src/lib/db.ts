import postgres from "postgres";

// One shared client per server instance. DATABASE_URL comes from Neon (via the Vercel integration) or a local Postgres.
const globalForDb = globalThis as unknown as { sql?: postgres.Sql; schemaReady?: Promise<void> };

export function sql(): postgres.Sql {
  if (!globalForDb.sql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set. See README.md for setup.");
    globalForDb.sql = postgres(url, {
      max: 5,
      ssl: /localhost|127\.0\.0\.1/.test(url) ? false : "require",
      onnotice: () => {},
    });
  }
  return globalForDb.sql;
}

// Creates the bookings table on first use. The exclusion constraint makes Postgres itself
// reject two confirmed bookings of the same bike with overlapping dates, even under concurrent requests.
export function ensureSchema(): Promise<void> {
  if (!globalForDb.schemaReady) {
    const db = sql();
    globalForDb.schemaReady = (async () => {
      await db`CREATE EXTENSION IF NOT EXISTS btree_gist`;
      await db`
        CREATE TABLE IF NOT EXISTS bookings (
          id          TEXT PRIMARY KEY,
          bike_id     TEXT NOT NULL,
          start_date  DATE NOT NULL,
          end_date    DATE NOT NULL,
          customer_name  TEXT NOT NULL,
          customer_email TEXT NOT NULL,
          customer_phone TEXT NOT NULL,
          pickup_location TEXT NOT NULL DEFAULT 'shop',
          pickup_time TEXT NOT NULL DEFAULT '09:00',
          addons      TEXT[] NOT NULL DEFAULT '{}',
          total       INTEGER NOT NULL,
          status      TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
          created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
          CHECK (end_date >= start_date),
          CONSTRAINT no_double_booking EXCLUDE USING gist (
            bike_id WITH =,
            daterange(start_date, end_date, '[]') WITH &&
          ) WHERE (status = 'confirmed')
        )`;
    })().catch((e) => {
      globalForDb.schemaReady = undefined;
      throw e;
    });
  }
  return globalForDb.schemaReady;
}
