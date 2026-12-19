import { handle } from "@/lib/route";
import { orderSchema } from "@/lib/validation";
import { requireUserId } from "@/lib/jwt";
import { createOrder } from "@/controllers/orders";
export async function POST(request: Request) { return handle(async () => { const userId = requireUserId(request); const { productId } = await orderSchema.validate({ productId: new URL(request.url).searchParams.get("productId") }); return createOrder(userId, productId); }); }
