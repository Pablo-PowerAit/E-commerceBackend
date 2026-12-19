import { handle } from "@/lib/route";
import { jsonBody } from "@/lib/errors";
import { profileSchema } from "@/lib/validation";
import { requireUserId } from "@/lib/jwt";
import { getMe, updateMe } from "@/controllers/users";
export async function GET(request: Request) { return handle(() => getMe(requireUserId(request))); }
export async function PATCH(request: Request) { return handle(async () => updateMe(requireUserId(request), await profileSchema.validate(await jsonBody(request), { stripUnknown: true }))); }
