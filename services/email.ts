import { ApiError } from "@/lib/errors";

async function send(to: string, subject: string, text: string) {
  if (process.env.SERVICES_MODE !== "live") { console.info(`[mock email] to=${to} subject=${subject} body=${text}`); return; }
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) throw new ApiError(500, "Email no configurado");
  const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text }) });
  if (!response.ok) throw new ApiError(502, `Resend respondió ${response.status}`);
}
export const email = {
  sendCode: (to: string, code: string) => send(to, "Tu código de acceso", `Tu código es ${code}. Vence en 10 minutos.`),
  sendPaymentConfirmation: (to: string, orderId: string) => send(to, "Pago confirmado", `Recibimos el pago de tu orden ${orderId}.`),
  notifyOperations: (orderId: string) => {
    if (process.env.SERVICES_MODE === "live" && !process.env.OPERATIONS_EMAIL) throw new ApiError(500, "OPERATIONS_EMAIL no configurado");
    return send(process.env.OPERATIONS_EMAIL || "operations@example.com", "Nueva compra para procesar", `Procesar orden ${orderId}.`);
  },
};
