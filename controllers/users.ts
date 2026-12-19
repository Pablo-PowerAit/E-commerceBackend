import { airtable } from "@/services/airtable";
import { ApiError } from "@/lib/errors";
import type { Address, User } from "@/models/types";

export async function getMe(userId: string) {
  const user = await airtable.getUser(userId);
  if (!user) throw new ApiError(404, "Usuario no encontrado");
  return user;
}
export async function updateMe(userId: string, fields: Pick<User, "name" | "phone">) { await getMe(userId); return airtable.updateUser(userId, fields); }
export async function updateAddress(userId: string, address: Address) { await getMe(userId); return airtable.updateUser(userId, { address }); }
export async function getMyOrders(userId: string) { await getMe(userId); return airtable.listOrdersForUser(userId); }
