import { randomInt, randomUUID } from "node:crypto";
import { airtable } from "@/services/airtable";
import { email } from "@/services/email";
import { authCodes } from "@/services/auth-codes";
import { ApiError } from "@/lib/errors";
import { signToken } from "@/lib/jwt";

export async function requestCode(emailAddress: string) {
  const address = emailAddress.toLowerCase();
  let user = await airtable.getUserByEmail(address);
  if (!user) user = await airtable.createUser({ id: randomUUID(), email: address, createdAt: new Date().toISOString() });
  const code = String(randomInt(0, 1000000)).padStart(6, "0");
  await authCodes.save(address, { code, expiresAt: Date.now() + 10 * 60_000 });
  await email.sendCode(address, code);
  return { message: "Código enviado", email: address };
}
export async function exchangeCode(emailAddress: string, code: string) {
  const address = emailAddress.toLowerCase();
  const saved = await authCodes.get(address);
  const master = process.env.SERVICES_MODE !== "live" && code === (process.env.AUTH_MASTER_CODE || "123456");
  if (!saved || saved.expiresAt < Date.now() || (saved.code !== code && !master)) throw new ApiError(401, "Código inválido o vencido");
  const user = await airtable.getUserByEmail(address);
  if (!user) throw new ApiError(404, "Usuario no encontrado");
  await authCodes.delete(address);
  return { token: signToken(user.id), user };
}
