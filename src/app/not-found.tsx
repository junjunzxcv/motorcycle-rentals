import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-7xl font-black text-brand-600">404</p>
      <h1 className="mt-3 text-2xl font-black uppercase">We couldn&apos;t find that</h1>
      <p className="mt-2 text-neutral-600">Check the link or booking reference and try again.</p>
      <Link href="/" className="btn-red mt-6">Back to home</Link>
    </div>
  );
}
