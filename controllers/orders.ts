import { randomUUID } from "node:crypto";
import { airtable } from "@/services/airtable";
import { mercadopago } from "@/services/mercadopago";
import { email } from "@/services/email";
import { getMe } from "./users";
import { getProduct } from "./products";
import { ApiError } from "@/lib/errors";
import type { Order } from "@/models/types";

export async function createOrder(userId: string, productId: string) {
  const [user, product] = await Promise.all([getMe(userId), getProduct(productId)]);
  if (product.stock < 1) throw new ApiError(409, "Producto sin stock");
  const order: Order = { id: randomUUID(), userId, productId, quantity: 1, unitPrice: product.price, total: product.price, status: "pending", createdAt: new Date().toISOString() };
  const created = await airtable.createOrder(order);
  const checkoutUrl = await mercadopago.createCheckout(created, product, user);
  await airtable.updateOrder(created.id, { checkoutUrl });
  return { orderId: created.id, checkoutUrl };
}
export async function getOrderForUser(userId: string, orderId: string) {
  const order = await airtable.getOrder(orderId);
  if (!order || order.userId !== userId) throw new ApiError(404, "Orden no encontrada");
  return { ...order, product: await getProduct(order.productId) };
}
export async function confirmPayment(input: { paymentId?: string; orderId?: string; status?: string }) {
  let orderId = input.orderId, paymentId = input.paymentId;
  if (process.env.SERVICES_MODE === "live") {
    if (!paymentId) throw new ApiError(400, "ID de pago requerido");
    const payment = await mercadopago.getPayment(paymentId);
    if (payment.status !== "approved") return { processed: false, status: payment.status };
    orderId = payment.external_reference;
  } else if (input.status !== "approved") return { processed: false, status: input.status || "unknown" };
  if (!orderId) throw new ApiError(400, "Orden requerida");
  const order = await airtable.getOrder(orderId);
  if (!order) throw new ApiError(404, "Orden no encontrada");
  if (order.status === "paid") return { processed: false, status: "paid", orderId };
  const user = await getMe(order.userId);
  await airtable.updateOrder(orderId, { status: "paid", paymentId, paidAt: new Date().toISOString() });
  const product = await getProduct(order.productId);
  await airtable.updateProduct(product.id, { stock: Math.max(0, product.stock - order.quantity) });
  await Promise.all([email.sendPaymentConfirmation(user.email, orderId), email.notifyOperations(orderId)]);
  return { processed: true, status: "paid", orderId };
}
