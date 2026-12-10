import type { Metadata } from "next";
import { ApplicationsManager } from "@/components/applications-manager";

export const metadata: Metadata = {
  title: "My Applications",
  description: "Track the progress of your internship applications.",
};

export default function ApplicationsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl p-8">
      <h1 className="text-3xl font-bold">My Applications</h1>
      <p className="mt-2 text-gray-600">
        Keep track of your internship application progress.
      </p>
      <ApplicationsManager />
    </main>
  );
}
