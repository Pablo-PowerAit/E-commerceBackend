import { store } from "@/models/mock-store";
import type { AuthCode } from "@/models/types";
import { ApiError } from "@/lib/errors";

function config() {
  const token = process.env.AIRTABLE_TOKEN, base = process.env.AIRTABLE_BASE_ID;
  if (!token || !base) throw new ApiError(500, "Airtable no configurado");
  return { token, base, table: process.env.AIRTABLE_CODES_TABLE || "AuthCodes" };
}
async function call(path: string, init: RequestInit = {}) {
  const { token, base, table } = config();
  const response = await fetch(`https://api.airtable.com/v0/${base}/${encodeURIComponent(table)}${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, cache: "no-store" });
  if (!response.ok) throw new ApiError(502, `Airtable respondió ${response.status}`);
  return response.json();
}
async function find(email: string): Promise<{ id: string; fields: { email: string; code: string; expiresAt: number } } | undefined> {
  let offset: string | undefined;
  do {
    const result = await call(offset ? `?offset=${encodeURIComponent(offset)}` : "") as { records: { id: string; fields: { email: string; code: string; expiresAt: number } }[]; offset?: string };
    const record = result.records.find(r => r.fields.email === email);
    if (record) return record;
    offset = result.offset;
  } while (offset);
}
export const authCodes = {
  async save(email: string, value: AuthCode) {
    if (process.env.SERVICES_MODE !== "live") { store.codes.set(email, value); return; }
    const old = await find(email);
    if (old) await call(`/${old.id}`, { method: "PATCH", body: JSON.stringify({ fields: value }) });
    else await call("", { method: "POST", body: JSON.stringify({ fields: { email, ...value } }) });
  },
  async get(email: string): Promise<AuthCode | undefined> {
    if (process.env.SERVICES_MODE !== "live") return store.codes.get(email);
    return (await find(email))?.fields;
  },
  async delete(email: string) {
    if (process.env.SERVICES_MODE !== "live") { store.codes.delete(email); return; }
    const old = await find(email);
    if (old) await call(`/${old.id}`, { method: "DELETE" });
  },
};
