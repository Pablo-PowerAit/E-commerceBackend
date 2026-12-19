import { handle } from "@/lib/route";
import { jsonBody } from "@/lib/errors";
import { tokenSchema } from "@/lib/validation";
import { exchangeCode } from "@/controllers/auth";
export async function POST(request: Request) { return handle(async () => { const input = await tokenSchema.validate(await jsonBody(request)); return exchangeCode(input.email, input.code); }); }
