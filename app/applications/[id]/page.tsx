import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getApplication,
  getInternship,
} from "@/lib/internships";

export async function generateMetadata({
  params,
}: PageProps<"/applications/[id]">): Promise<Metadata> {
  const { id } = await params;
  const application = await getApplication(id);

  if (!application) return {};

  const internship = await getInternship(
    String(application.internshipId)
  );

  return {
    title: internship
      ? `Application: ${internship.title}`
      : "Application Details",
  };
}

export default async function ApplicationDetailsPage({
  params,
}: PageProps<"/applications/[id]">) {
  const { id } = await params;
  const application = await getApplication(id);

  if (!application) notFound();

  const internship = await getInternship(
    String(application.internshipId)
  );

  if (!internship) notFound();

  return (
    <main className="mx-auto w-full max-w-4xl p-8">
      <h1 className="text-3xl font-bold">Application Details</h1>

      <h2 className="mt-4 text-xl font-semibold">
        {internship.title}
      </h2>

      <p>{internship.company}</p>
      <p className="mt-4">
        Status: <strong>{application.status}</strong>
      </p>

      <p className="mt-2">Applied: {application.appliedAt || "Not applied yet"}</p>

      <p className="mt-4">Notes: {application.notes}</p>

      <Link href="/applications" className="mt-6 inline-block underline">
        Back to applications
      </Link>
    </main>
  );
}