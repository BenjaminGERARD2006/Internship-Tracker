"use client";

import { useEffect, useState } from "react";

type VoteResponse = {
  vote?: { internshipId: number; votes: number; hasVoted: boolean };
  error?: { code: string; message: string };
};

const voterStorageKey = "internship-tracker-voter-id";

function getVoterId(): string {
  const savedId = window.localStorage.getItem(voterStorageKey);
  if (savedId) return savedId;
  const newId = window.crypto.randomUUID();
  window.localStorage.setItem(voterStorageKey, newId);
  return newId;
}

async function readVote(internshipId: number, voterId: string) {
  const query = new URLSearchParams({ internshipId: String(internshipId), voterId });
  const response = await fetch("/api/votes?" + query.toString(), { cache: "no-store" });
  const payload = (await response.json()) as VoteResponse;
  if (!response.ok || !payload.vote) {
    throw new Error(payload.error?.message ?? "Votes could not be loaded.");
  }
  return payload.vote;
}

export function InternshipVote({ internshipId }: { internshipId: number }) {
  const [voterId, setVoterId] = useState<string | null>(null);
  const [voteCount, setVoteCount] = useState<number | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadVote() {
      setLoading(true);
      setError(null);
      try {
        const id = getVoterId();
        const vote = await readVote(internshipId, id);
        if (active) {
          setVoterId(id);
          setVoteCount(vote.votes);
          setHasVoted(vote.hasVoted);
        }
      } catch {
        if (active) setError("Votes could not be loaded. Please retry.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadVote();
    return () => { active = false; };
  }, [internshipId]);

  async function submitVote() {
    if (!voterId) return;
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ internshipId, voterId }),
      });
      const payload = (await response.json()) as VoteResponse & { message?: string };
      if (!response.ok) {
        throw new Error(payload.error?.message ?? "Your vote could not be saved.");
      }
      const refreshedVote = await readVote(internshipId, voterId);
      setVoteCount(refreshedVote.votes);
      setHasVoted(refreshedVote.hasVoted);
      setMessage(payload.message ?? "Vote updated.");
    } catch {
      setError("Your vote could not be saved. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="mt-4 text-sm text-gray-500" aria-live="polite">Loading votes…</p>;
  }

  if (error && voteCount === null) {
    return (
      <div className="mt-4" role="status">
        <p className="text-sm text-red-700">{error}</p>
        <button
          type="button"
          onClick={() => {
            const id = voterId ?? getVoterId();
            setVoterId(id);
            setLoading(true);
            setError(null);
            void readVote(internshipId, id)
              .then((vote) => {
                setVoteCount(vote.votes);
                setHasVoted(vote.hasVoted);
              })
              .catch(() => setError("Votes could not be loaded. Please retry."))
              .finally(() => setLoading(false));
          }}
          className="mt-2 text-sm underline"
        >
          Retry loading votes
        </button>
      </div>
    );
  }

  return (
    <div className="mt-4 border-t pt-4">
      <p className="text-sm text-gray-700" aria-live="polite">
        {voteCount === 0 ? "No votes yet." : voteCount + (voteCount === 1 ? " vote" : " votes")}
      </p>
      <button
        type="button"
        onClick={submitVote}
        disabled={submitting || hasVoted}
        className="mt-2 rounded border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Submitting…" : hasVoted ? "You voted" : "Vote for this internship"}
      </button>
      {error ? <p className="mt-2 text-sm text-red-700" role="alert">{error}</p> : null}
      {message ? <p className="mt-2 text-sm text-gray-600" aria-live="polite">{message}</p> : null}
    </div>
  );
}
