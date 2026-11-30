import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SHOP } from "@/lib/options";
import ChatButton from "@/components/ChatButton";
import RevealObserver from "@/components/RevealObserver";
import "./globals.css";

export const metadata: Metadata = {
  title: "MotoRent DVO — Scooter rentals on Samal Island",
  description: "Rent an automatic scooter on Samal Island, Davao. Pick up at the wharf or get it delivered to your resort.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

const nav = [
  ["/bikes", "Bikes"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
  ["/bookings", "My booking"],
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased">
        <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/90 backdrop-blur">
          <nav className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between">
            <Link href="/" className="font-black text-xl tracking-tight uppercase">
              Moto<span className="text-brand-600">Rent</span> <span className="text-neutral-400">DVO</span>
            </Link>
            <div className="hidden md:flex items-center gap-7 text-sm font-semibold">
              {nav.map(([href, label]) => (
                <Link key={href} href={href} className="hover:text-brand-600">{label}</Link>
              ))}
              <Link href="/bikes" className="btn-red btn-shine py-2! px-5!">Book now</Link>
            </div>
            <details className="md:hidden relative group">
              <summary className="list-none cursor-pointer h-10 w-10 -mr-2 flex items-center justify-center rounded-full hover:bg-neutral-100" aria-label="Menu">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
              </summary>
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl">
                {nav.map(([href, label]) => (
                  <Link key={href} href={href} className="block rounded-xl px-4 py-3 font-semibold hover:bg-neutral-50">{label}</Link>
                ))}
                <Link href="/bikes" className="btn-red w-full mt-1">Book now</Link>
              </div>
            </details>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <ChatButton />
        <RevealObserver />
        <footer className="bg-ink text-neutral-400 text-sm">
          <div className="mx-auto max-w-6xl px-4 py-12 grid gap-8 sm:grid-cols-3">
            <div>
              <p className="font-black text-white text-lg uppercase">Moto<span className="text-brand-500">Rent</span> DVO</p>
              <p className="mt-2">Scooter rentals on Samal Island, a short ferry ride from Davao City.</p>
            </div>
            <div>
              <p className="eyebrow text-neutral-500!">Visit</p>
              <p className="mt-2">{SHOP.address}</p>
              <p>{SHOP.hours}</p>
            </div>
            <div>
              <p className="eyebrow text-neutral-500!">Explore</p>
              <div className="mt-2 flex flex-col gap-1">
                <Link href="/bikes" className="hover:text-white">All bikes</Link>
                <Link href="/faq" className="hover:text-white">FAQ</Link>
                <Link href="/contact" className="hover:text-white">Contact</Link>
                <Link href="/admin" className="hover:text-white">Staff login</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10">
            <p className="mx-auto max-w-6xl px-4 py-5 text-xs">
              Mock project: no real bookings, payments or motorcycles. Motorcycle photos and specs © Honda Philippines and Yamaha Motor Philippines, used for demo purposes only.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
