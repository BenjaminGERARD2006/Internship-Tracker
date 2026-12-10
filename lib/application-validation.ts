import type { ApplicationInput } from "@/lib/internships";

const applicationStatuses = new Set(["Saved", "Applied", "Interview", "Rejected", "Offer"]);

export function validateApplicationInput(
  value: unknown,
): { data?: ApplicationInput; fields: Record<string, string> } {
  const fields: Record<string, string> = {};
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { fields: { body: "Provide a JSON object." } };
  }

  const body = value as Record<string, unknown>;
  if (!Number.isSafeInteger(body.internshipId) || Number(body.internshipId) < 1) {
    fields.internshipId = "Choose an internship.";
  }
  if (typeof body.status !== "string" || !applicationStatuses.has(body.status)) {
    fields.status = "Choose Saved, Applied, Interview, Rejected, or Offer.";
  }
  if (typeof body.appliedAt !== "string" ||
    (body.appliedAt !== "" && (!/^\d{4}-\d{2}-\d{2}$/.test(body.appliedAt) ||
      Number.isNaN(Date.parse(`${body.appliedAt}T00:00:00.000Z`)) ||
      new Date(`${body.appliedAt}T00:00:00.000Z`).toISOString().slice(0, 10) !== body.appliedAt))) {
    fields.appliedAt = "Use a date in YYYY-MM-DD format or leave it blank.";
  }
  if (typeof body.notes !== "string" || body.notes.length > 1000) {
    fields.notes = "Notes must be text with at most 1000 characters.";
  }

  if (Object.keys(fields).length) return { fields };
  return {
    data: {
      internshipId: body.internshipId as number,
      status: body.status as string,
      appliedAt: body.appliedAt as string,
      notes: body.notes as string,
    },
    fields,
  };
}
