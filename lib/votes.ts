import { randomUUID } from "node:crypto";
import { readFile, rename, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import "server-only";
import { getInternships } from "@/lib/internships";

export type VoteSummary = {
  internshipId: number;
  votes: number;
  hasVoted: boolean;
};

type Vote = {
  id: string;
  internshipId: number;
  voterId: string;
  createdAt: string;
};

const votesFile = join(process.cwd(), "data", "votes.json");
let writeQueue: Promise<void> = Promise.resolve();

async function readVotes(): Promise<Vote[]> {
  const content = await readFile(votesFile, "utf8");
  const parsed: unknown = JSON.parse(content);
  if (!Array.isArray(parsed)) throw new Error("Vote storage must contain a JSON array.");
  return parsed as Vote[];
}

function summarizeVotes(votes: Vote[], internshipId: number, voterId?: string): VoteSummary {
  const internshipVotes = votes.filter((vote) => vote.internshipId === internshipId);
  return {
    internshipId,
    votes: internshipVotes.length,
    hasVoted: voterId ? internshipVotes.some((vote) => vote.voterId === voterId) : false,
  };
}

async function updateVotes<T>(
  update: (votes: Vote[]) => { votes: Vote[]; result: T }
): Promise<T> {
  const operation = writeQueue.then(async () => {
    const currentVotes = await readVotes();
    const { votes, result } = update(currentVotes);
    const temporaryFile = votesFile + "." + randomUUID() + ".tmp";
    try {
      await writeFile(temporaryFile, JSON.stringify(votes, null, 2) + "\n", "utf8");
      await rename(temporaryFile, votesFile);
    } catch (error) {
      await unlink(temporaryFile).catch(() => undefined);
      throw error;
    }
    return result;
  });

  writeQueue = operation.then(() => undefined, () => undefined);
  return operation;
}

export async function getVoteSummaries(voterId?: string): Promise<VoteSummary[]> {
  const [internships, votes] = await Promise.all([getInternships(), readVotes()]);
  return internships.map((internship) => summarizeVotes(votes, internship.id, voterId));
}

export async function castVote(
  internshipId: number,
  voterId: string
): Promise<{ created: boolean; vote: VoteSummary }> {
  return updateVotes<{ created: boolean; vote: VoteSummary }>((votes) => {
    const alreadyVoted = votes.some(
      (vote) => vote.internshipId === internshipId && vote.voterId === voterId
    );
    if (alreadyVoted) {
      return {
        votes,
        result: { created: false, vote: summarizeVotes(votes, internshipId, voterId) },
      };
    }

    const updatedVotes = [
      ...votes,
      { id: randomUUID(), internshipId, voterId, createdAt: new Date().toISOString() },
    ];
    return {
      votes: updatedVotes,
      result: { created: true, vote: summarizeVotes(updatedVotes, internshipId, voterId) },
    };
  });
}
