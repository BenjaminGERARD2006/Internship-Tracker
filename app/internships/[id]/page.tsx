import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getInternship,
  getInternships,
} from "@/lib/internships";

export async function generateStaticParams() {
  const internships = await getInternships();

  return internships.map((internship) => ({
    id: String(internship.id),
  }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps<"/internships/[id]">): Promise<Metadata> {
  const { id } = await params;
  const internship = await getInternship(id);

  if (!internship) return {};

  return {
    title: internship.title,
    description: `${internship.title} at ${internship.company}`,
  };
}

export default async function InternshipDetailsPage({
  params,
}: PageProps<"/internships/[id]">) {
  const { id } = await params;
  const internship = await getInternship(id);

  if (!internship) notFound();

  return (
    <main className="mx-auto w-full max-w-4xl p-8">
      <h1 className="text-3xl font-bold">{internship.title}</h1>

      <p className="mt-2 font-medium">{internship.company}</p>
      <p className="text-gray-500">{internship.location}</p>

      <p className="mt-6">{internship.description}</p>

      <p className="mt-4 text-sm text-gray-500">
        Published: {internship.createdAt}
      </p>

      <a
        href={internship.applicationUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-6 inline-block rounded bg-black px-5 py-3 text-white"
      >
        View Application
      </a>

      <div>
        <Link href="/internships" className="mt-6 inline-block underline">
          Back to internships
        </Link>
      </div>
    </main>
  );
}
