import { z } from "zod";

export const ALLOWED_EMAIL_REGEX =
  /^[A-Za-z0-9._%+-]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/i;

export function isValidRun(run: string) {
  const cleaned = run.trim().toUpperCase();
  if (!/^[0-9]{6,8}[0-9K]$/.test(cleaned)) return false;
  const body = cleaned.slice(0, -1);
  const expected = cleaned.at(-1);
  let sum = 0;
  let multiplier = 2;
  for (let index = body.length - 1; index >= 0; index -= 1) {
    sum += Number(body[index]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const remainder = 11 - (sum % 11);
  const digit = remainder === 11 ? "0" : remainder === 10 ? "K" : String(remainder);
  return digit === expected;
}

const email = z
  .string()
  .trim()
  .min(1, "Correo requerido")
  .max(100, "Máximo 100 caracteres")
  .email("Correo inválido")
  .regex(ALLOWED_EMAIL_REGEX, "Dominio no permitido");

const password = z
  .string()
  .min(4, "Mínimo 4 caracteres")
  .max(10, "Máximo 10 caracteres");

export const loginSchema = z.object({
  email,
  password,
});

export const registerSchema = z.object({
  email,
  password,
  run: z
    .string()
    .trim()
    .min(7, "RUN inválido")
    .max(9, "RUN inválido")
    .refine(isValidRun, "RUN inválido"),
  firstName: z
    .string()
    .trim()
    .min(1, "Nombre requerido")
    .max(50, "Máximo 50 caracteres"),
  lastName: z
    .string()
    .trim()
    .min(1, "Apellidos requeridos")
    .max(100, "Máximo 100 caracteres"),
  phone: z.string().trim().max(30, "Máximo 30 caracteres").optional(),
  birthDate: z.string().optional(),
  regionId: z.number().int().positive("Región requerida"),
  comunaId: z.number().int().positive("Comuna requerida"),
  address: z
    .string()
    .trim()
    .min(1, "Dirección requerida")
    .max(300, "Máximo 300 caracteres"),
});

export const profileSchema = registerSchema.omit({
  email: true,
  password: true,
});

export const credentialsSchema = z
  .object({
    email,
    currentPassword: z.string().min(1, "Contraseña actual requerida"),
    newPassword: z
      .string()
      .refine(
        (value) => !value || (value.length >= 4 && value.length <= 10),
        "Entre 4 y 10 caracteres",
      ),
    confirmPassword: z.string(),
  })
  .refine((values) => !values.newPassword || values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden",
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type CredentialsValues = z.infer<typeof credentialsSchema>;
