export function apiError(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>,
) {
  return Response.json(
    { error: { code, message, ...(fields ? { fields } : {}) } },
    { status },
  );
}
