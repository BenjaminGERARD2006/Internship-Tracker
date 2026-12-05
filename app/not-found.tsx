import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-4xl p-8">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-3 text-gray-600">We could not find the page or item you requested.</p>
      <Link href="/" className="mt-6 inline-block underline">Return to the homepage</Link>
    </main>
  );
}
