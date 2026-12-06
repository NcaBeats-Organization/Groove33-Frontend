import { z } from "zod";

import { ALLOWED_EMAIL_REGEX } from "@/lib/validation/auth";

export const OTHER_SUBJECT = "Otro asunto";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nombre requerido")
    .max(100, "Máximo 100 caracteres"),
  email: z
    .string()
    .trim()
    .min(1, "Correo requerido")
    .max(100, "Máximo 100 caracteres")
    .email("Correo inválido")
    .regex(ALLOWED_EMAIL_REGEX, "Dominio no permitido"),
  subject: z.string().trim().min(1, "Asunto requerido").max(120, "Máximo 120 caracteres"),
  customSubject: z.string().trim().max(120, "Máximo 120 caracteres").optional(),
  message: z
    .string()
    .trim()
    .min(1, "Comentario requerido")
    .max(500, "Máximo 500 caracteres"),
}).superRefine((values, context) => {
  if (values.subject === OTHER_SUBJECT && !values.customSubject?.trim()) {
    context.addIssue({
      code: "custom",
      path: ["customSubject"],
      message: "Escribe tu asunto",
    });
  }
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Correo inválido").max(100, "Máximo 100 caracteres"),
});

export type ContactValues = z.infer<typeof contactSchema>;
