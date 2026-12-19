import { handle } from "@/lib/route";
import { requireUserId } from "@/lib/jwt";
import { getMyOrders } from "@/controllers/users";
export async function GET(request: Request) { return handle(() => getMyOrders(requireUserId(request))); }
