import "server-only";
import { promises as fs } from "fs";
import path from "path";

// Storage backend: a Google Sheet behind a Google Apps Script web app (apps-script/Code.gs).
// Without SHEETS_API_URL (local development) it falls back to a JSON file in .data/.

export type BookingRow = {
  id: string;
  bike_id: string;
  start_date: string;
  end_date: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  pickup_location: string;
  pickup_time: string;
  addons: string; // comma-separated add-on ids
  total: string;
  status: string; // confirmed | cancelled
  created_at: string;
  license_number?: string;
  license_country?: string;
  license_expiry?: string;
  license_front_url?: string;
  license_back_url?: string;
  contract_urls?: string; // newline-separated Drive links
};

export type UploadFile = { name: string; type: string; base64: string };
export type LicenseFiles = { licenseFront: UploadFile; licenseBack: UploadFile };

export type LeadRow = {
  id: string;
  created_at: string;
  name: string;
  contact: string;
  bike_id: string;
  start_date: string;
  end_date: string;
  message: string;
  status: string; // new | contacted | booked | lost
};

type Db = { bookings: BookingRow[]; leads: LeadRow[] };

export interface Store {
  listBookings(): Promise<BookingRow[]>;
  createBooking(row: BookingRow, files?: LicenseFiles): Promise<"ok" | "overlap">;
  addContractFiles(id: string, files: UploadFile[]): Promise<boolean>;
  cancelBooking(id: string): Promise<boolean>;
  listLeads(): Promise<LeadRow[]>;
  createLead(row: LeadRow): Promise<void>;
  updateLead(id: string, status: string): Promise<boolean>;
}

const overlaps = (a: BookingRow, b: BookingRow) =>
  a.bike_id === b.bike_id && a.status === "confirmed" && a.start_date <= b.end_date && b.start_date <= a.end_date;

class SheetsStore implements Store {
  constructor(private url: string, private secret: string) {}
  private async call<T>(action: string, params: Record<string, unknown> = {}): Promise<T> {
    const res = await fetch(this.url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret: this.secret, action, ...params }),
      cache: "no-store",
      redirect: "follow",
    });
    const text = await res.text();
    let data: { ok: boolean; error?: string } & T;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(
        `Sheets API returned a web page instead of data (HTTP ${res.status}). Check that SHEETS_API_URL is the Web app URL ending in /exec and the deployment's access is set to "Anyone".`
      );
    }
    if (!data.ok && data.error !== "overlap") {
      const hint = data.error === "unauthorized" ? " (SHEETS_API_SECRET doesn't match the SECRET script property)" : "";
      throw new Error("Sheets API error: " + data.error + hint);
    }
    return data;
  }
  async listBookings() {
    return (await this.call<{ rows: BookingRow[] }>("listBookings")).rows;
  }
  async createBooking(row: BookingRow, files?: LicenseFiles) {
    const r = await this.call<{ ok: boolean; error?: string }>("createBooking", { booking: row, files });
    return r.ok ? "ok" : "overlap";
  }
  async addContractFiles(id: string, files: UploadFile[]) {
    return (await this.call<{ changed: boolean }>("addContractFiles", { id, files })).changed;
  }
  async cancelBooking(id: string) {
    return (await this.call<{ changed: boolean }>("cancelBooking", { id })).changed;
  }
  async listLeads() {
    return (await this.call<{ rows: LeadRow[] }>("listLeads")).rows;
  }
  async createLead(row: LeadRow) {
    await this.call("createLead", { lead: row });
  }
  async updateLead(id: string, status: string) {
    return (await this.call<{ changed: boolean }>("updateLead", { id, status })).changed;
  }
}

// Local dev store. A promise chain serializes writes, mirroring the Apps Script lock.
class FileStore implements Store {
  private file = path.join(process.cwd(), ".data", "db.json");
  private queue: Promise<unknown> = Promise.resolve();
  private async read(): Promise<Db> {
    try {
      return JSON.parse(await fs.readFile(this.file, "utf8"));
    } catch {
      return { bookings: [], leads: [] };
    }
  }
  private write(db: Db) {
    return fs.mkdir(path.dirname(this.file), { recursive: true }).then(() => fs.writeFile(this.file, JSON.stringify(db, null, 2)));
  }
  private locked<T>(fn: (db: Db) => Promise<T> | T): Promise<T> {
    const run = this.queue.then(async () => {
      const db = await this.read();
      const out = await fn(db);
      await this.write(db);
      return out;
    });
    this.queue = run.catch(() => {});
    return run;
  }
  async listBookings() {
    return (await this.read()).bookings;
  }
  private async saveFile(name: string, f: UploadFile) {
    const dir = path.join(process.cwd(), ".data", "uploads");
    await fs.mkdir(dir, { recursive: true });
    const file = path.join(dir, name.replace(/[^\w.-]+/g, "_"));
    await fs.writeFile(file, Buffer.from(f.base64, "base64"));
    return "file://" + file;
  }
  createBooking(row: BookingRow, files?: LicenseFiles) {
    return this.locked(async (db) => {
      if (db.bookings.some((b) => overlaps(b, row))) return "overlap" as const;
      if (files) {
        row.license_front_url = await this.saveFile(`${row.id}-license-front-${files.licenseFront.name}`, files.licenseFront);
        row.license_back_url = await this.saveFile(`${row.id}-license-back-${files.licenseBack.name}`, files.licenseBack);
      }
      db.bookings.push(row);
      return "ok" as const;
    });
  }
  addContractFiles(id: string, files: UploadFile[]) {
    return this.locked(async (db) => {
      const b = db.bookings.find((x) => x.id === id);
      if (!b) return false;
      const urls = [];
      for (const f of files) urls.push(await this.saveFile(`${id}-contract-${f.name}`, f));
      b.contract_urls = [...(b.contract_urls ? b.contract_urls.split("\n") : []), ...urls].join("\n");
      return true;
    });
  }
  cancelBooking(id: string) {
    return this.locked((db) => {
      const b = db.bookings.find((x) => x.id === id && x.status === "confirmed");
      if (b) b.status = "cancelled";
      return !!b;
    });
  }
  async listLeads() {
    return (await this.read()).leads;
  }
  createLead(row: LeadRow) {
    return this.locked((db) => {
      db.leads.push(row);
    });
  }
  updateLead(id: string, status: string) {
    return this.locked((db) => {
      const l = db.leads.find((x) => x.id === id);
      if (l) l.status = status;
      return !!l;
    });
  }
}

const g = globalThis as unknown as { store?: Store };

// Env values pasted into dashboards often pick up spaces, newlines or quotes.
export function clean(v: string | undefined): string {
  return (v ?? "").trim().replace(/^["']|["']$/g, "").trim();
}

export function store(): Store {
  if (!g.store) {
    const url = clean(process.env.SHEETS_API_URL);
    if (url) {
      const secret = clean(process.env.SHEETS_API_SECRET);
      if (!secret) throw new Error("SHEETS_API_SECRET is not set.");
      g.store = new SheetsStore(url, secret);
    } else if (process.env.VERCEL) {
      throw new Error("SHEETS_API_URL is not set. See README.md to connect the Google Sheet.");
    } else {
      g.store = new FileStore();
    }
  }
  return g.store;
}
