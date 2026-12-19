import { handle } from "@/lib/route";
import { requireUserId } from "@/lib/jwt";
import { getOrderForUser } from "@/controllers/orders";
export async function GET(request: Request, context: { params: Promise<{ orderId: string }> }) { return handle(async () => getOrderForUser(requireUserId(request), (await context.params).orderId)); }
