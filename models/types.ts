export type Address = { street: string; city: string; province: string; postalCode: string; country: string };
export type User = { id: string; email: string; name?: string; phone?: string; address?: Address; createdAt: string };
export type Product = { id: string; title: string; description: string; price: number; currency: "ARS"; stock: number; image: string };
export type OrderStatus = "pending" | "paid" | "cancelled";
export type Order = { id: string; userId: string; productId: string; quantity: number; unitPrice: number; total: number; status: OrderStatus; paymentId?: string; checkoutUrl?: string; createdAt: string; paidAt?: string };
export type AuthCode = { code: string; expiresAt: number };
