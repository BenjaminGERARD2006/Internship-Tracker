import { getInternship, parseId } from "@/lib/internships";
import { apiError } from "@/lib/api-response";
import { castVote, getVoteSummaries } from "@/lib/votes";

function isValidVoterId(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const internshipIdValue = searchParams.get("internshipId");
  const voterId = searchParams.get("voterId");
  if (internshipIdValue !== null && !parseId(internshipIdValue)) {
    return apiError(400, "INVALID_REQUEST", "internshipId must be a positive integer.");
  }
  if (voterId !== null && !isValidVoterId(voterId)) {
    return apiError(400, "INVALID_REQUEST", "voterId must be a UUID.");
  }

  try {
    const summaries = await getVoteSummaries(voterId ?? undefined);
    if (internshipIdValue === null) return Response.json({ votes: summaries });
    const internship = await getInternship(internshipIdValue);
    if (!internship) return apiError(404, "INTERNSHIP_NOT_FOUND", "Internship not found.");
    const vote = summaries.find((summary) => summary.internshipId === internship.id);
    if (!vote) return apiError(404, "INTERNSHIP_NOT_FOUND", "Internship not found.");
    return Response.json({ vote });
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Votes could not be loaded.");
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const fields: Record<string, string> = {};
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return apiError(422, "VALIDATION_ERROR", "Fix the highlighted fields.", {
      body: "Provide a JSON object.",
    });
  }
  const input = body as Record<string, unknown>;
  if (!Number.isSafeInteger(input.internshipId) || Number(input.internshipId) < 1) {
    fields.internshipId = "Choose an internship.";
  }
  if (!isValidVoterId(input.voterId)) fields.voterId = "A valid voter UUID is required.";
  if (Object.keys(fields).length) {
    return apiError(422, "VALIDATION_ERROR", "Fix the highlighted fields.", fields);
  }

  try {
    const result = await castVote(input.internshipId as number, input.voterId as string);
    if (!result) return apiError(404, "INTERNSHIP_NOT_FOUND", "Internship not found.");
    return Response.json(
      {
        vote: result.vote,
        message: result.created ? "Your vote was recorded." : "You have already voted for this internship.",
      },
      { status: result.created ? 201 : 200 },
    );
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Your vote could not be saved.");
  }
}
