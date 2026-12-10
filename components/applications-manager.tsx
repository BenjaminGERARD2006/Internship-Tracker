"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Internship = { id: number; title: string; company: string };
type Application = {
  id: number;
  internshipId: number;
  status: string;
  appliedAt: string;
  notes: string;
  updatedAt: string;
  internship: Internship;
};
type Draft = Pick<Application, "internshipId" | "status" | "appliedAt" | "notes">;
type ApiError = { error?: { message?: string; fields?: Record<string, string> } };

const statuses = ["Saved", "Applied", "Interview", "Rejected", "Offer"];

async function readError(response: Response, fallback: string) {
  const body = (await response.json().catch(() => ({}))) as ApiError;
  const details = body.error?.fields ? Object.values(body.error.fields).join(" ") : "";
  return details || body.error?.message || fallback;
}

export function ApplicationsManager() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [newApplication, setNewApplication] = useState<Draft>({
    internshipId: 0,
    status: "Saved",
    appliedAt: "",
    notes: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [applicationsResponse, internshipsResponse] = await Promise.all([
        fetch("/api/applications", { cache: "no-store" }),
        fetch("/api/internships", { cache: "no-store" }),
      ]);
      if (!applicationsResponse.ok) throw new Error(await readError(applicationsResponse, "Applications could not be loaded."));
      if (!internshipsResponse.ok) throw new Error(await readError(internshipsResponse, "Internships could not be loaded."));
      const applicationData = (await applicationsResponse.json()) as { applications: Application[] };
      const internshipData = (await internshipsResponse.json()) as { internships: Internship[] };
      setError(null);
      setApplications(applicationData.applications);
      setInternships(internshipData.internships);
      setNewApplication((current) => ({
        ...current,
        internshipId: current.internshipId || internshipData.internships[0]?.id || 0,
      }));
      setDrafts(Object.fromEntries(applicationData.applications.map((application) => [application.id, {
        internshipId: application.internshipId,
        status: application.status,
        appliedAt: application.appliedAt,
        notes: application.notes,
      }])));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Applications could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadData);
  }, [loadData]);

  async function createApplication(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newApplication),
      });
      if (!response.ok) throw new Error(await readError(response, "Application could not be created."));
      setNewApplication((current) => ({ ...current, status: "Saved", appliedAt: "", notes: "" }));
      setMessage("Application added.");
      await loadData();
    } catch (writeError) {
      setError(writeError instanceof Error ? writeError.message : "Application could not be created.");
    } finally {
      setSaving(false);
    }
  }

  async function updateApplication(id: number) {
    const draft = drafts[id];
    if (!draft) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(`/api/applications/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (!response.ok) throw new Error(await readError(response, "Application could not be updated."));
      setMessage("Application updated.");
      await loadData();
    } catch (writeError) {
      setError(writeError instanceof Error ? writeError.message : "Application could not be updated.");
    } finally {
      setSaving(false);
    }
  }

  async function removeApplication(id: number) {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(`/api/applications/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await readError(response, "Application could not be deleted."));
      setMessage("Application deleted.");
      await loadData();
    } catch (writeError) {
      setError(writeError instanceof Error ? writeError.message : "Application could not be deleted.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="mt-6" role="status">Loading applications…</p>;

  return (
    <div className="mt-6 space-y-6">
      {error ? <p className="rounded border border-red-300 p-3 text-red-800" role="alert">{error}</p> : null}
      {message ? <p className="rounded border border-green-300 p-3 text-green-800" role="status">{message}</p> : null}

      <form onSubmit={createApplication} className="space-y-3 rounded-lg border p-5">
        <h2 className="text-xl font-semibold">Track an internship</h2>
        <label className="block text-sm font-medium">
          Internship
          <select
            className="mt-1 block w-full rounded border p-2"
            value={newApplication.internshipId}
            onChange={(event) => setNewApplication({ ...newApplication, internshipId: Number(event.target.value) })}
            required
          >
            {internships.map((internship) => <option key={internship.id} value={internship.id}>{internship.title} — {internship.company}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Status
          <select className="mt-1 block w-full rounded border p-2" value={newApplication.status} onChange={(event) => setNewApplication({ ...newApplication, status: event.target.value })}>
            {statuses.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Applied on
          <input type="date" className="mt-1 block w-full rounded border p-2" value={newApplication.appliedAt} onChange={(event) => setNewApplication({ ...newApplication, appliedAt: event.target.value })} />
        </label>
        <label className="block text-sm font-medium">
          Notes
          <textarea maxLength={1000} className="mt-1 block w-full rounded border p-2" value={newApplication.notes} onChange={(event) => setNewApplication({ ...newApplication, notes: event.target.value })} />
        </label>
        <button type="submit" disabled={saving || internships.length === 0} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">
          {saving ? "Saving…" : "Add application"}
        </button>
      </form>

      {applications.length === 0 ? (
        <p className="rounded-lg border p-5 text-gray-600">No applications tracked yet.</p>
      ) : applications.map((application) => {
        const draft = drafts[application.id] ?? application;
        const setDraft = (field: keyof Draft, value: string | number) => {
          setDrafts((current) => ({ ...current, [application.id]: { ...draft, [field]: value } }));
        };
        return (
          <article key={application.id} className="space-y-3 rounded-lg border p-5">
            <h2 className="text-xl font-semibold">
              <Link href={`/applications/${application.id}`} className="hover:underline">{application.internship.title}</Link>
            </h2>
            <p>{application.internship.company}</p>
            <label className="block text-sm font-medium">
              Status
              <select className="mt-1 block w-full rounded border p-2" value={draft.status} onChange={(event) => setDraft("status", event.target.value)}>
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Applied on
              <input type="date" className="mt-1 block w-full rounded border p-2" value={draft.appliedAt} onChange={(event) => setDraft("appliedAt", event.target.value)} />
            </label>
            <label className="block text-sm font-medium">
              Notes
              <textarea maxLength={1000} className="mt-1 block w-full rounded border p-2" value={draft.notes} onChange={(event) => setDraft("notes", event.target.value)} />
            </label>
            <div className="flex gap-3">
              <button type="button" disabled={saving} onClick={() => void updateApplication(application.id)} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">Save changes</button>
              <button type="button" disabled={saving} onClick={() => void removeApplication(application.id)} className="rounded border px-4 py-2 disabled:opacity-50">Delete</button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
