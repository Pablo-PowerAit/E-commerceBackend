import * as yup from "yup";

export const emailSchema = yup.object({ email: yup.string().email().required() }).noUnknown().required();
export const tokenSchema = yup.object({ email: yup.string().email().required(), code: yup.string().matches(/^\d{6}$/).required() }).noUnknown().required();
export const profileSchema = yup.object({ name: yup.string().trim().min(1).max(100), phone: yup.string().trim().max(30) }).noUnknown().required().test("nonempty", "Enviá al menos un campo", value => Object.keys(value).length > 0);
export const addressSchema = yup.object({ street: yup.string().trim().required(), city: yup.string().trim().required(), province: yup.string().trim().required(), postalCode: yup.string().trim().required(), country: yup.string().trim().required() }).noUnknown().required();
export const searchSchema = yup.object({ q: yup.string().trim().default(""), offset: yup.number().integer().min(0).default(0), limit: yup.number().integer().min(1).max(100).default(10) }).required();
export const orderSchema = yup.object({ productId: yup.string().required() }).required();
export const webhookSchema = yup.object({ id: yup.string(), type: yup.string(), data: yup.object({ id: yup.mixed<string | number>().required() }).optional().default(undefined), orderId: yup.string(), status: yup.string() }).required();
