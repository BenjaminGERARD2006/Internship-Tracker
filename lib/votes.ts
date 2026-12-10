import "server-only";

import { prisma } from "@/lib/prisma";
import { hasPrismaCode } from "@/lib/internships";

export type VoteSummary = {
  internshipId: number;
  votes: number;
  hasVoted: boolean;
};

export async function getVoteSummaries(voterId?: string): Promise<VoteSummary[]> {
  const rows = await prisma.internship.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      voteCount: true,
      votes: voterId ? { where: { voterId }, select: { id: true } } : false,
    },
  });
  return rows.map((row) => ({
    internshipId: row.id,
    votes: row.voteCount,
    hasVoted: voterId ? row.votes.length > 0 : false,
  }));
}

export async function castVote(
  internshipId: number,
  voterId: string,
): Promise<{ created: boolean; vote: VoteSummary } | undefined> {
  try {
    const vote = await prisma.$transaction(async (tx) => {
      await tx.vote.create({ data: { internshipId, voterId } });
      const internship = await tx.internship.update({
        where: { id: internshipId },
        data: { voteCount: { increment: 1 } },
        select: { voteCount: true },
      });
      return {
        internshipId,
        votes: internship.voteCount,
        hasVoted: true,
      };
    });
    return { created: true, vote };
  } catch (err) {
    if (hasPrismaCode(err, "P2003")) return undefined;
    if (hasPrismaCode(err, "P2002")) {
      const summary = (await getVoteSummaries(voterId)).find(
        (item) => item.internshipId === internshipId,
      );
      return summary ? { created: false, vote: summary } : undefined;
    }
    if (hasPrismaCode(err, "P2025")) return undefined;
    throw err;
  }
}
