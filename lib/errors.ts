import { ValidationError } from "yup";
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
export function errorResponse(error: unknown): Response {
  if (error instanceof ValidationError) return Response.json({ error: "Datos inválidos", details: error.errors }, { status: 400 });
  if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.status });
  console.error(error);
  return Response.json({ error: "Error interno" }, { status: 500 });
}
export async function jsonBody(request: Request): Promise<unknown> {
  try { return await request.json(); } catch { throw new ApiError(400, "JSON inválido"); }
}
