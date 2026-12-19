import { errorResponse } from "./errors";
export async function handle(fn: () => Promise<unknown>): Promise<Response> {
  try { return Response.json(await fn()); } catch (error) { return errorResponse(error); }
}
