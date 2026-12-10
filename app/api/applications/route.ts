import { createApplication, getApplications, hasPrismaCode } from "@/lib/internships";
import { apiError } from "@/lib/api-response";
import { validateApplicationInput } from "@/lib/application-validation";

export async function GET() {
  try {
    return Response.json({ applications: await getApplications() });
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Applications could not be loaded.");
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const validation = validateApplicationInput(body);
  if (!validation.data) {
    return apiError(422, "VALIDATION_ERROR", "Fix the highlighted fields.", validation.fields);
  }

  try {
    const application = await createApplication(validation.data);
    if (!application) return apiError(404, "INTERNSHIP_NOT_FOUND", "Internship not found.");
    return Response.json({ application }, { status: 201 });
  } catch (err) {
    if (hasPrismaCode(err, "P2002")) {
      return apiError(409, "APPLICATION_EXISTS", "An application already exists for this internship.");
    }
    return apiError(500, "INTERNAL_ERROR", "Application could not be saved.");
  }
}
