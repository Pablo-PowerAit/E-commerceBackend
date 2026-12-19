import { handle } from "@/lib/route";
import { getProduct } from "@/controllers/products";
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) { return handle(async () => getProduct((await context.params).id)); }
