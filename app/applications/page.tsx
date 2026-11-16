import type { Metadata } from "next";
import Link from "next/link";
import {
  getApplications,
  getInternships,
} from "@/lib/internships";

export const metadata: Metadata = {
  title: "My Applications",
  description: "Track the progress of your internship applications.",
};

export default async function ApplicationsPage() {
  const applications = await getApplications();
  const internships = await getInternships();

  return (
    <main className="mx-auto w-full max-w-4xl p-8">
      <h1 className="text-3xl font-bold">My Applications</h1>

      <p className="mt-2 text-gray-600">
        Keep track of your internship application progress.
      </p>

      <div className="mt-6 space-y-4">
        {applications.map((application) => {
          const internship = internships.find(
            (item) => item.id === application.internshipId
          );

          if (!internship) return null;

          return (
            <article key={application.id} className="rounded-lg border p-5">
              <h2 className="text-xl font-semibold">
                <Link
                  href={`/applications/${application.id}`}
                  className="hover:underline"
                >
                  {internship.title}
                </Link>
              </h2>

              <p>{internship.company}</p>
              <p className="mt-2 text-sm">
                Status: <strong>{application.status}</strong>
              </p>
            </article>
          );
        })}
      </div>
    </main>
  );
}