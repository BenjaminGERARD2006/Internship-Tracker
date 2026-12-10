import { deleteApplication, getApplication, hasPrismaCode, parseId, updateApplication } from "@/lib/internships";
import { apiError } from "@/lib/api-response";
import { validateApplicationInput } from "@/lib/application-validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id: idValue } = await context.params;
  const id = parseId(idValue);
  if (!id) return apiError(400, "INVALID_ID", "Application ID must be a positive integer.");
  try {
    const application = await getApplication(String(id));
    if (!application) return apiError(404, "APPLICATION_NOT_FOUND", "Application not found.");
    return Response.json({ application });
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Application could not be loaded.");
  }
}

export async function PUT(request: Request, context: RouteContext) {
  const { id: idValue } = await context.params;
  const id = parseId(idValue);
  if (!id) return apiError(400, "INVALID_ID", "Application ID must be a positive integer.");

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
    const application = await updateApplication(id, validation.data);
    if (!application) return apiError(404, "APPLICATION_NOT_FOUND", "Application not found.");
    return Response.json({ application });
  } catch (err) {
    if (hasPrismaCode(err, "P2002")) {
      return apiError(409, "APPLICATION_EXISTS", "An application already exists for this internship.");
    }
    return apiError(500, "INTERNAL_ERROR", "Application could not be updated.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id: idValue } = await context.params;
  const id = parseId(idValue);
  if (!id) return apiError(400, "INVALID_ID", "Application ID must be a positive integer.");
  try {
    if (!(await deleteApplication(id))) {
      return apiError(404, "APPLICATION_NOT_FOUND", "Application not found.");
    }
    return new Response(null, { status: 204 });
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Application could not be deleted.");
  }
}
