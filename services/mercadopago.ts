import type { Order, Product, User } from "@/models/types";
import { ApiError } from "@/lib/errors";

function token() { if (!process.env.MERCADOPAGO_ACCESS_TOKEN) throw new ApiError(500, "Mercado Pago no configurado"); return process.env.MERCADOPAGO_ACCESS_TOKEN; }
export const mercadopago = {
  async createCheckout(order: Order, product: Product, user: User) {
    if (process.env.SERVICES_MODE !== "live") return `https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=mock-${order.id}`;
    const response = await fetch("https://api.mercadopago.com/checkout/preferences", { method: "POST", headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json", "X-Idempotency-Key": order.id }, body: JSON.stringify({ items: [{ id: product.id, title: product.title, quantity: order.quantity, currency_id: product.currency, unit_price: product.price }], payer: { email: user.email }, external_reference: order.id, notification_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/ipn/mercadopago` }) });
    if (!response.ok) throw new ApiError(502, `Mercado Pago respondió ${response.status}`);
    const preference = await response.json() as { init_point?: string };
    if (!preference.init_point) throw new ApiError(502, "Mercado Pago no devolvió URL de pago");
    return preference.init_point;
  },
  async getPayment(id: string): Promise<{ status: string; external_reference: string }> {
    if (process.env.SERVICES_MODE !== "live") throw new ApiError(400, "Pago mock sin ID externo");
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${token()}` }, cache: "no-store" });
    if (!response.ok) throw new ApiError(502, `Mercado Pago respondió ${response.status}`);
    return response.json() as Promise<{ status: string; external_reference: string }>;
  },
};
