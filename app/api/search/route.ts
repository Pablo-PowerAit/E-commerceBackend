import { handle } from "@/lib/route";
import { searchSchema } from "@/lib/validation";
import { searchProducts } from "@/controllers/products";
export async function GET(request: Request) { return handle(async () => { const params = new URL(request.url).searchParams; const value = await searchSchema.validate({ q: params.get("q") ?? "", offset: params.get("offset") ?? undefined, limit: params.get("limit") ?? undefined }); return searchProducts(value.q, value.offset, value.limit); }); }
