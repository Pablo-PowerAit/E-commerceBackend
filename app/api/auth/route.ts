import { handle } from "@/lib/route";
import { jsonBody } from "@/lib/errors";
import { emailSchema } from "@/lib/validation";
import { requestCode } from "@/controllers/auth";
export async function POST(request: Request) { return handle(async () => requestCode((await emailSchema.validate(await jsonBody(request))).email)); }
