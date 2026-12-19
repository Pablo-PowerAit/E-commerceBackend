import type { AuthCode, Order, Product, User } from "./types";

type Store = { users: User[]; products: Product[]; orders: Order[]; codes: Map<string, AuthCode> };
const initialProducts: Product[] = [
  { id: "prod-auriculares", title: "Auriculares inalámbricos", description: "Bluetooth, estuche de carga y 20 horas de batería.", price: 54990, currency: "ARS", stock: 12, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800" },
  { id: "prod-teclado", title: "Teclado mecánico compacto", description: "Teclas retroiluminadas y conexión USB-C.", price: 89900, currency: "ARS", stock: 7, image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800" },
  { id: "prod-mouse", title: "Mouse ergonómico", description: "Sensor óptico y seis botones programables.", price: 32900, currency: "ARS", stock: 0, image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800" },
];
const initialUsers: User[] = [{ id: "user-demo", email: "demo@example.com", name: "Usuario Demo", createdAt: new Date().toISOString() }];
const globalStore = globalThis as typeof globalThis & { __ecommerceMockStore?: Store };
export const store: Store = globalStore.__ecommerceMockStore ??= { users: initialUsers, products: initialProducts, orders: [], codes: new Map() };
export function resetMockStore() { store.users = structuredClone(initialUsers); store.products = structuredClone(initialProducts); store.orders = []; store.codes.clear(); }
