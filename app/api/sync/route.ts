import { handle } from "@/lib/route";
import { ApiError } from "@/lib/errors";
import { syncProducts } from "@/controllers/products";
export async function GET(request: Request) { return handle(async () => { if (process.env.SERVICES_MODE === "live" && (!process.env.SYNC_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.SYNC_SECRET}`)) throw new ApiError(401, "No autorizado"); return syncProducts(); }); }
