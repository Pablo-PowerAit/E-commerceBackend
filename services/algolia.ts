import type { Product } from "@/models/types";
import { airtable } from "./airtable";
import { ApiError } from "@/lib/errors";

function config() {
  const app = process.env.ALGOLIA_APP_ID, key = process.env.ALGOLIA_ADMIN_API_KEY, index = process.env.ALGOLIA_INDEX;
  if (!app || !key || !index) throw new ApiError(500, "Algolia no configurado");
  return { app, key, index };
}
export const algolia = {
  async search(q: string, offset: number, limit: number): Promise<{ hits: Product[]; total: number }> {
    if (process.env.SERVICES_MODE !== "live") {
      const matches = (await airtable.listProducts()).filter(p => p.stock > 0 && `${p.title} ${p.description}`.toLowerCase().includes(q.toLowerCase()));
      return { hits: matches.slice(offset, offset + limit), total: matches.length };
    }
    const { app, key, index } = config();
    const response = await fetch(`https://${app}-dsn.algolia.net/1/indexes/${encodeURIComponent(index)}/query`, { method: "POST", headers: { "X-Algolia-Application-Id": app, "X-Algolia-API-Key": key, "Content-Type": "application/json" }, body: JSON.stringify({ query: q, offset, length: limit, filters: "stock > 0" }), cache: "no-store" });
    if (!response.ok) throw new ApiError(502, `Algolia respondió ${response.status}`);
    const result = await response.json() as { hits: (Product & { objectID: string })[]; nbHits: number };
    return { hits: result.hits.map(({ objectID, ...hit }) => ({ ...hit, id: hit.id || objectID })), total: result.nbHits };
  },
  async sync(products: Product[]) {
    if (process.env.SERVICES_MODE !== "live") return products.length;
    const { app, key, index } = config();
    const response = await fetch(`https://${app}.algolia.net/1/indexes/${encodeURIComponent(index)}/batch`, { method: "POST", headers: { "X-Algolia-Application-Id": app, "X-Algolia-API-Key": key, "Content-Type": "application/json" }, body: JSON.stringify({ requests: products.map(p => ({ action: "updateObject", body: { ...p, objectID: p.id } })) }) });
    if (!response.ok) throw new ApiError(502, `Algolia respondió ${response.status}`);
    return products.length;
  },
};
