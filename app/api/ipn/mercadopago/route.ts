import { handle } from "@/lib/route";
import { jsonBody } from "@/lib/errors";
import { webhookSchema } from "@/lib/validation";
import { confirmPayment } from "@/controllers/orders";
export async function POST(request: Request) { return handle(async () => { const input = await webhookSchema.validate(await jsonBody(request)); return confirmPayment({ paymentId: input.data?.id ? String(input.data.id) : input.id, orderId: input.orderId, status: input.status }); }); }
