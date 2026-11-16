import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Home",
  description: "Manage and track your internship applications.",
};

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-4xl p-8">
      <h1 className="text-4xl font-bold">Internship Tracker</h1>

      <p className="mt-4 text-gray-600">
        Keep your internship search organised. Save opportunities,
        track applications and manage your progress in one place.
      </p>

      <div className="mt-8 flex gap-4">
        <Link
          href="/internships"
          className="rounded bg-black px-5 py-3 text-white"
        >
          Browse Internships
        </Link>

        <Link
          href="/applications"
          className="rounded border px-5 py-3"
        >
          My Applications
        </Link>
      </div>
    </main>
  );
}
