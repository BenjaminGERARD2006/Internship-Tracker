import "dotenv/config";
import { readFile } from "node:fs/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

type InternshipSeed = {
  id: number; title: string; company: string; location: string;
  description: string; applicationUrl: string; createdAt: string;
};
type ApplicationSeed = {
  id: number; internshipId: number; status: string;
  appliedAt: string; notes: string; updatedAt: string;
};
type VoteSeed = { id: string; internshipId: number; voterId: string; createdAt: string };

async function readSeed<T>(filename: string): Promise<T> {
  return JSON.parse(await readFile(`data/seed/${filename}`, "utf8")) as T;
}

async function main() {
  const [internships, applications, votes] = await Promise.all([
    readSeed<InternshipSeed[]>("internships.json"),
    readSeed<ApplicationSeed[]>("applications.json"),
    readSeed<VoteSeed[]>("votes.json"),
  ]);
  await prisma.$transaction([
    prisma.vote.deleteMany(),
    prisma.application.deleteMany(),
    prisma.internship.deleteMany(),
  ]);
  await prisma.internship.createMany({
    data: internships.map((item) => ({
      ...item,
      createdAt: new Date(`${item.createdAt}T00:00:00.000Z`),
      voteCount: votes.filter((vote) => vote.internshipId === item.id).length,
    })),
  });
  await prisma.$queryRaw`SELECT setval(pg_get_serial_sequence('"Internship"', 'id'), (SELECT MAX(id) FROM "Internship"))`;
  await prisma.application.createMany({
    data: applications.map((item) => ({
      ...item,
      updatedAt: new Date(`${item.updatedAt}T00:00:00.000Z`),
    })),
  });
  await prisma.vote.createMany({
    data: votes.map((vote) => ({
      internshipId: vote.internshipId,
      voterId: vote.voterId,
      createdAt: new Date(vote.createdAt),
    })),
  });
  await prisma.$queryRaw`SELECT setval(pg_get_serial_sequence('"Application"', 'id'), (SELECT MAX(id) FROM "Application"))`;
  await prisma.$queryRaw`SELECT setval(pg_get_serial_sequence('"Vote"', 'id'), (SELECT COALESCE(MAX(id), 1) FROM "Vote"), (SELECT COUNT(*) > 0 FROM "Vote"))`;
  console.log(`Seeded ${internships.length} internships, ${applications.length} applications, ${votes.length} votes`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
