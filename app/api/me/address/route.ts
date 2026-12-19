import { handle } from "@/lib/route";
import { jsonBody } from "@/lib/errors";
import { addressSchema } from "@/lib/validation";
import { requireUserId } from "@/lib/jwt";
import { updateAddress } from "@/controllers/users";
export async function PATCH(request: Request) { return handle(async () => updateAddress(requireUserId(request), await addressSchema.validate(await jsonBody(request), { stripUnknown: true }))); }
