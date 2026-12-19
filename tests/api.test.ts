import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { resetMockStore } from "../models/mock-store";
import { requestCode, exchangeCode } from "../controllers/auth";
import { getMe, updateAddress, updateMe, getMyOrders } from "../controllers/users";
import { searchProducts, getProduct, syncProducts } from "../controllers/products";
import { createOrder, getOrderForUser, confirmPayment } from "../controllers/orders";
import { requireUserId } from "../lib/jwt";
import { ApiError } from "../lib/errors";
import { webhookSchema } from "../lib/validation";

process.env.SERVICES_MODE = "mock";
process.env.JWT_SECRET = "unit-test-secret";
beforeEach(() => resetMockStore());

test("auth crea usuario, acepta código maestro una vez y emite Bearer", async () => {
  await requestCode("pablo@example.com");
  const { token, user } = await exchangeCode("pablo@example.com", "123456");
  assert.equal(requireUserId(new Request("http://localhost/api/me", { headers: { Authorization: `Bearer ${token}` } })), user.id);
  await assert.rejects(() => exchangeCode("pablo@example.com", "123456"), (e: unknown) => e instanceof ApiError && e.status === 401);
});

test("perfil, dirección, búsqueda, stock y sincronización", async () => {
  await requestCode("demo@example.com");
  const { user } = await exchangeCode("demo@example.com", "123456");
  assert.equal((await updateMe(user.id, { name: "Pablo" })).name, "Pablo");
  assert.equal((await updateAddress(user.id, { street: "Calle 1", city: "CABA", province: "Buenos Aires", postalCode: "1000", country: "AR" })).address?.city, "CABA");
  assert.equal((await getMe(user.id)).name, "Pablo");
  assert.equal((await searchProducts("", 0, 10)).total, 2);
  assert.equal((await getProduct("prod-mouse")).stock, 0);
  assert.equal((await syncProducts()).synced, 3);
});

test("compra, aislamiento por usuario, IPN idempotente y aviso", async () => {
  await requestCode("demo@example.com");
  const { user } = await exchangeCode("demo@example.com", "123456");
  await assert.rejects(() => createOrder(user.id, "prod-mouse"), (e: unknown) => e instanceof ApiError && e.status === 409);
  const { orderId, checkoutUrl } = await createOrder(user.id, "prod-auriculares");
  assert.match(checkoutUrl, /^https:\/\//);
  assert.equal((await getMyOrders(user.id)).length, 1);
  assert.equal((await getOrderForUser(user.id, orderId)).status, "pending");
  await assert.rejects(() => getOrderForUser("other-user", orderId), (e: unknown) => e instanceof ApiError && e.status === 404);
  assert.equal((await confirmPayment({ orderId, status: "approved" })).processed, true);
  assert.equal((await confirmPayment({ orderId, status: "approved" })).processed, false);
  assert.equal((await getOrderForUser(user.id, orderId)).status, "paid");
  assert.equal((await getProduct("prod-auriculares")).stock, 11);
});

test("webhook acepta payload mock y payload de Mercado Pago", async () => {
  assert.equal((await webhookSchema.validate({ orderId: "order-1", status: "approved" })).orderId, "order-1");
  assert.equal((await webhookSchema.validate({ type: "payment", data: { id: "123" } })).data?.id, "123");
});
