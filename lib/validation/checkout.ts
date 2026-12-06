import { z } from "zod";

export const checkoutSchema = z.object({
  shippingRecipient: z
    .string()
    .trim()
    .min(1, "Nombre requerido")
    .max(100, "Máximo 100 caracteres"),
  shippingPhone: z.string().trim().max(30, "Máximo 30 caracteres").optional(),
  shippingAddress: z
    .string()
    .trim()
    .min(1, "Dirección requerida")
    .max(300, "Máximo 300 caracteres"),
  shippingCity: z
    .string()
    .trim()
    .min(1, "Ciudad requerida")
    .max(100, "Máximo 100 caracteres"),
  shippingRegionId: z.number().int().positive("Región requerida"),
  shippingComunaId: z.number().int().positive("Comuna requerida"),
  notes: z.string().trim().max(500, "Máximo 500 caracteres").optional(),
  useWallet: z.boolean(),
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;
