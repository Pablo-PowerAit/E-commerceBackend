import jwt from "jsonwebtoken";
import { ApiError } from "./errors";

function secret() {
  const value = process.env.JWT_SECRET ?? (process.env.SERVICES_MODE === "live" || process.env.VERCEL ? "" : "local-demo-secret-change-me");
  if (!value) throw new ApiError(500, "JWT_SECRET no configurado");
  return value;
}
export function signToken(userId: string) { return jwt.sign({ sub: userId }, secret(), { expiresIn: "7d" }); }
export function requireUserId(request: Request): string {
  const match = /^Bearer\s+(.+)$/i.exec(request.headers.get("authorization") ?? "");
  if (!match) throw new ApiError(401, "Token Bearer requerido");
  try {
    const payload = jwt.verify(match[1], secret());
    if (typeof payload === "string" || !payload.sub) throw new Error("invalid");
    return payload.sub;
  } catch { throw new ApiError(401, "Token inválido o vencido"); }
}
