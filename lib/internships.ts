import "server-only";

import internships from "@/data/internships.json";
import applications from "@/data/applications.json";

export type Internship = {
  id: number;
  title: string;
  company: string;
  location: string;
  description: string;
  applicationUrl: string;
  createdAt: string;
};

export type Application = {
  id: number;
  internshipId: number;
  status: string;
  appliedAt: string;
  notes: string;
  updatedAt: string;
};

export async function getInternships(): Promise<Internship[]> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return internships;
}

export async function getInternship(id: string): Promise<Internship | undefined> {
  const all = await getInternships();
  return all.find((internship) => String(internship.id) === id);
}

export async function getApplications(): Promise<Application[]> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return applications;
}

export async function getApplication(id: string): Promise<Application | undefined> {
  const all = await getApplications();
  return all.find((application) => String(application.id) === id);
}
