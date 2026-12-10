import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type Internship = {
  id: number;
  title: string;
  company: string;
  location: string;
  description: string;
  applicationUrl: string;
  createdAt: string;
};

export type ApplicationInput = {
  internshipId: number;
  status: string;
  appliedAt: string;
  notes: string;
};

export type Application = ApplicationInput & {
  id: number;
  updatedAt: string;
  internship?: Internship;
};

export function parseId(value: string): number | undefined {
  if (!/^[1-9]\d*$/.test(value)) return undefined;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : undefined;
}

export function hasPrismaCode(err: unknown, code: "P2002" | "P2003" | "P2025") {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}

function toInternship(row: {
  id: number; title: string; company: string; location: string;
  description: string; applicationUrl: string; createdAt: Date;
}): Internship {
  return {
    id: row.id,
    title: row.title,
    company: row.company,
    location: row.location,
    description: row.description,
    applicationUrl: row.applicationUrl,
    createdAt: row.createdAt.toISOString().slice(0, 10),
  };
}

function toApplication(row: {
  id: number; internshipId: number; status: string; appliedAt: string;
  notes: string; updatedAt: Date;
  internship?: Parameters<typeof toInternship>[0];
}): Application {
  return {
    id: row.id,
    internshipId: row.internshipId,
    status: row.status,
    appliedAt: row.appliedAt,
    notes: row.notes,
    updatedAt: row.updatedAt.toISOString(),
    ...(row.internship ? { internship: toInternship(row.internship) } : {}),
  };
}

export async function getInternships(): Promise<Internship[]> {
  const rows = await prisma.internship.findMany({ orderBy: { id: "asc" } });
  return rows.map(toInternship);
}

export async function getInternship(idValue: string): Promise<Internship | undefined> {
  const id = parseId(idValue);
  if (!id) return undefined;
  const row = await prisma.internship.findUnique({ where: { id } });
  return row ? toInternship(row) : undefined;
}

export async function getApplications(): Promise<Application[]> {
  const rows = await prisma.application.findMany({
    orderBy: { id: "asc" },
    include: { internship: true },
  });
  return rows.map(toApplication);
}

export async function getApplication(idValue: string): Promise<Application | undefined> {
  const id = parseId(idValue);
  if (!id) return undefined;
  const row = await prisma.application.findUnique({
    where: { id },
    include: { internship: true },
  });
  return row ? toApplication(row) : undefined;
}

export async function createApplication(input: ApplicationInput): Promise<Application | undefined> {
  try {
    const row = await prisma.application.create({ data: input, include: { internship: true } });
    return toApplication(row);
  } catch (err) {
    if (hasPrismaCode(err, "P2003")) return undefined;
    throw err;
  }
}

export async function updateApplication(
  id: number,
  input: ApplicationInput,
): Promise<Application | undefined> {
  try {
    const row = await prisma.application.update({
      where: { id },
      data: input,
      include: { internship: true },
    });
    return toApplication(row);
  } catch (err) {
    if (hasPrismaCode(err, "P2025") || hasPrismaCode(err, "P2003")) return undefined;
    throw err;
  }
}

export async function deleteApplication(id: number): Promise<boolean> {
  try {
    await prisma.application.delete({ where: { id } });
    return true;
  } catch (err) {
    if (hasPrismaCode(err, "P2025")) return false;
    throw err;
  }
}
