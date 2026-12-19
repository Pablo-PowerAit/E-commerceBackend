import { store } from "@/models/mock-store";
import type { Order, Product, User } from "@/models/types";
import { ApiError } from "@/lib/errors";

const live = () => process.env.SERVICES_MODE === "live";
function config() {
  const token = process.env.AIRTABLE_TOKEN, base = process.env.AIRTABLE_BASE_ID;
  if (!token || !base) throw new ApiError(500, "Airtable no configurado");
  return { token, base };
}
async function request<T>(table: string, path = "", options: RequestInit = {}): Promise<T> {
  const { token, base } = config();
  const response = await fetch(`https://api.airtable.com/v0/${base}/${encodeURIComponent(table)}${path}`, { ...options, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...options.headers }, cache: "no-store" });
  if (!response.ok) throw new ApiError(502, `Airtable respondió ${response.status}`);
  return response.json() as Promise<T>;
}
type RecordOf<T> = { id: string; fields: Omit<T, "id"> };
const fromRecord = <T>(record: RecordOf<T>) => ({ ...record.fields, id: record.id }) as T;
const decodeUser = (user: User): User => {
  const raw = user.address as User["address"] | string;
  return { ...user, address: typeof raw === "string" ? JSON.parse(raw) : raw };
};
const table = (name: "PRODUCTS" | "USERS" | "ORDERS") => process.env[`AIRTABLE_${name}_TABLE`] || ({ PRODUCTS: "Products", USERS: "Users", ORDERS: "Orders" })[name];
async function list<T>(name: "PRODUCTS" | "USERS" | "ORDERS"): Promise<T[]> {
  let offset: string | undefined; const all: T[] = [];
  do {
    const result: { records: RecordOf<T>[]; offset?: string } = await request(table(name), offset ? `?offset=${encodeURIComponent(offset)}` : "");
    all.push(...result.records.map(fromRecord<T>)); offset = result.offset;
  } while (offset);
  return all;
}
async function create<T extends { id: string }>(name: "USERS" | "ORDERS", value: T): Promise<T> {
  const { id: _id, ...fields } = value;
  const result = await request<RecordOf<T>>(table(name), "", { method: "POST", body: JSON.stringify({ fields }) });
  return fromRecord(result);
}
async function update<T extends { id: string }>(name: "PRODUCTS" | "USERS" | "ORDERS", id: string, fields: Partial<T>): Promise<T> {
  const result = await request<RecordOf<T>>(table(name), `/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ fields }) });
  return fromRecord(result);
}
export const airtable = {
  listProducts: async () => live() ? list<Product>("PRODUCTS") : store.products,
  getProduct: async (id: string) => live() ? (await list<Product>("PRODUCTS")).find(p => p.id === id) : store.products.find(p => p.id === id),
  updateProduct: async (id: string, fields: Partial<Product>) => {
    if (live()) return update<Product>("PRODUCTS", id, fields);
    const product = store.products.find(p => p.id === id); if (!product) throw new ApiError(404, "Producto no encontrado");
    Object.assign(product, fields); return product;
  },
  getUserByEmail: async (email: string) => (live() ? (await list<User>("USERS")).map(decodeUser) : store.users).find(u => u.email === email),
  getUser: async (id: string) => (live() ? (await list<User>("USERS")).map(decodeUser) : store.users).find(u => u.id === id),
  createUser: async (user: User) => { if (live()) return create("USERS", user); store.users.push(user); return user; },
  updateUser: async (id: string, fields: Partial<User>) => {
    if (live()) {
      const airtableFields = fields.address ? { ...fields, address: JSON.stringify(fields.address) } : fields;
      return decodeUser(await update<User>("USERS", id, airtableFields as Partial<User>));
    }
    const user = store.users.find(u => u.id === id); if (!user) throw new ApiError(404, "Usuario no encontrado");
    Object.assign(user, fields); return user;
  },
  createOrder: async (order: Order) => { if (live()) return create("ORDERS", order); store.orders.push(order); return order; },
  getOrder: async (id: string) => (live() ? await list<Order>("ORDERS") : store.orders).find(o => o.id === id),
  listOrdersForUser: async (userId: string) => (live() ? await list<Order>("ORDERS") : store.orders).filter(o => o.userId === userId),
  updateOrder: async (id: string, fields: Partial<Order>) => {
    if (live()) return update<Order>("ORDERS", id, fields);
    const order = store.orders.find(o => o.id === id); if (!order) throw new ApiError(404, "Orden no encontrada");
    Object.assign(order, fields); return order;
  },
};
