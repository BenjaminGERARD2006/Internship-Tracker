import type { Metadata } from "next";
import Link from "next/link";
import { InternshipVote } from "@/components/internship-vote";
import { getInternships } from "@/lib/internships";

export const metadata: Metadata = {
  title: "Internships",
  description: "Browse available internship opportunities.",
};

export default async function InternshipsPage() {
  const internships = await getInternships();
  return (
    <main className="mx-auto w-full max-w-4xl p-8">
      <h1 className="text-3xl font-bold">Internship Opportunities</h1>
      <p className="mt-2 text-gray-600">
        Explore internship opportunities and vote for the roles that interest you.
      </p>
      <div className="mt-6 space-y-4">
        {internships.map((internship) => (
          <article key={internship.id} className="rounded-lg border p-5">
            <h2 className="text-xl font-semibold">
              <Link href={"/internships/" + internship.id} className="hover:underline">
                {internship.title}
              </Link>
            </h2>
            <p className="mt-1">{internship.company}</p>
            <p className="text-sm text-gray-500">{internship.location}</p>
            <InternshipVote internshipId={internship.id} />
          </article>
        ))}
      </div>
    </main>
  );
}
