import { airtable } from "@/services/airtable";
import { algolia } from "@/services/algolia";
import { ApiError } from "@/lib/errors";

export async function searchProducts(q: string, offset: number, limit: number) { return { ...await algolia.search(q, offset, limit), offset, limit }; }
export async function getProduct(id: string) {
  const product = await airtable.getProduct(id);
  if (!product) throw new ApiError(404, "Producto no encontrado");
  return product;
}
export async function syncProducts() { return { synced: await algolia.sync(await airtable.listProducts()) }; }
