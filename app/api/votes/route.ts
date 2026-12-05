import { getInternship } from "@/lib/internships";
import { castVote, getVoteSummaries } from "@/lib/votes";

type ApiErrorCode = "INVALID_REQUEST" | "VALIDATION_ERROR" | "INTERNSHIP_NOT_FOUND" | "INTERNAL_ERROR";

function apiError(code: ApiErrorCode, message: string, status: number) {
  return Response.json({ error: { code, message } }, { status });
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isValidVoterId(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function GET(request: Request) {
  try {
    const searchParams = new URL(request.url).searchParams;
    const internshipIdValue = searchParams.get("internshipId");
    const voterIdValue = searchParams.get("voterId");

    if (internshipIdValue !== null && !/^[1-9]\d*$/.test(internshipIdValue)) {
      return apiError("INVALID_REQUEST", "internshipId must be a positive integer.", 400);
    }
    if (voterIdValue !== null && !isValidVoterId(voterIdValue)) {
      return apiError("INVALID_REQUEST", "voterId must be a UUID.", 400);
    }

    if (internshipIdValue !== null) {
      const internship = await getInternship(internshipIdValue);
      if (!internship) {
        return apiError("INTERNSHIP_NOT_FOUND", "The requested internship does not exist.", 404);
      }
    }

    const summaries = await getVoteSummaries(voterIdValue ?? undefined);
    if (internshipIdValue !== null) {
      const vote = summaries.find((summary) => summary.internshipId === Number(internshipIdValue));
      if (!vote) {
        return apiError("INTERNSHIP_NOT_FOUND", "The requested internship does not exist.", 404);
      }
      return Response.json({ vote });
    }
    return Response.json({ votes: summaries });
  } catch {
    return apiError("INTERNAL_ERROR", "Votes could not be loaded. Please try again.", 500);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_REQUEST", "Request body must be valid JSON.", 400);
  }

  if (
    typeof body !== "object" || body === null ||
    !("internshipId" in body) || !("voterId" in body)
  ) {
    return apiError(
      "INVALID_REQUEST",
      "Request body must include internshipId and voterId.",
      400
    );
  }

  if (!isPositiveInteger(body.internshipId) || !isValidVoterId(body.voterId)) {
    return apiError(
      "VALIDATION_ERROR",
      "internshipId must be a positive integer and voterId must be a UUID.",
      422
    );
  }

  try {
    const internship = await getInternship(String(body.internshipId));
    if (!internship) {
      return apiError("INTERNSHIP_NOT_FOUND", "The requested internship does not exist.", 404);
    }

    const result = await castVote(body.internshipId, body.voterId);
    return Response.json(
      {
        vote: result.vote,
        message: result.created
          ? "Your vote was recorded."
          : "You have already voted for this internship.",
      },
      { status: result.created ? 201 : 200 }
    );
  } catch {
    return apiError("INTERNAL_ERROR", "Your vote could not be saved. Please try again.", 500);
  }
}
