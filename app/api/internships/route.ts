import { getInternships } from "@/lib/internships";
import { apiError } from "@/lib/api-response";

export async function GET() {
  try {
    return Response.json({ internships: await getInternships() });
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Internships could not be loaded.");
  }
}
