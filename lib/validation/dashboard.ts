import { z } from "zod";

import { ALLOWED_EMAIL_REGEX, isValidRun } from "@/lib/validation/auth";

const optionalImageUrl = z
  .string()
  .trim()
  .max(500, "Máximo 500 caracteres")
  .refine(
    (value) => !value || /^https?:\/\/\S+$/i.test(value),
    "Debe ser una URL http/https válida",
  )
  .optional();

export const productFormSchema = z.object({
  title: z.string().trim().min(1, "Nombre requerido").max(100, "Máximo 100 caracteres"),
  artist: z.string().trim().min(1, "Artista requerido").max(100, "Máximo 100 caracteres"),
  description: z.string().trim().max(500, "Máximo 500 caracteres").optional(),
  price: z.number().min(0, "Precio inválido"),
  salePrice: z.number().min(0, "Precio de oferta inválido").optional(),
  stock: z.number().int().min(0, "Stock inválido"),
  criticalStock: z.number().int().min(0, "Stock crítico inválido"),
  categoryId: z.number().int().positive("Categoría requerida"),
  condition: z.enum(["M", "NM", "VG+", "VG"]),
  format: z.enum(['LP 12"', '7"', "Doble LP", "Box Set"]),
  weight: z.string().trim().max(20).optional(),
  rpm: z.enum(["33⅓ RPM", "45 RPM"]).optional(),
  releaseYear: z.number().int().min(1900).max(2100).optional(),
  label: z.string().trim().max(100).optional(),
  country: z.string().trim().max(100).optional(),
  coverColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color inválido"),
  coverTextColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color inválido"),
  imageUrl: optionalImageUrl,
  used: z.boolean(),
  featured: z.boolean(),
  sellerId: z.number().int().positive().optional(),
})
  .refine(
    (values) => values.price > 0 && Math.round(values.price) % 1000 === 990,
    { path: ["price"], message: "El precio debe terminar en 990" },
  )
  .refine(
    (values) =>
      !values.salePrice ||
      (values.salePrice < values.price &&
        Math.round(values.salePrice) % 1000 === 990),
    {
      path: ["salePrice"],
      message: "El precio de oferta debe ser menor y terminar en 990",
    },
  );

export const blogFormSchema = z.object({
  title: z.string().trim().min(1, "Título requerido").max(200),
  excerpt: z.string().trim().min(1, "Extracto requerido").max(500),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  authorName: z.string().trim().min(1, "Autor requerido").max(120),
  coverColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color inválido"),
  coverTextColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color inválido"),
  imageUrl: optionalImageUrl,
  quote: z.string().trim().max(500).optional(),
  paragraphs: z.string().trim().min(1, "Agrega al menos un párrafo"),
});

export const adminUserFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Correo requerido")
    .max(100, "Máximo 100 caracteres")
    .email("Correo inválido")
    .regex(ALLOWED_EMAIL_REGEX, "Dominio no permitido"),
  password: z
    .string()
    .refine((value) => value.length === 0 || (value.length >= 4 && value.length <= 10), {
      message: "Entre 4 y 10 caracteres",
    }),
  role: z.enum(["CLIENTE", "VENDEDOR", "ADMIN"]),
  run: z.string().trim().min(7, "RUN inválido").max(9, "RUN inválido").refine(isValidRun, "RUN inválido"),
  firstName: z.string().trim().min(1, "Nombre requerido").max(50),
  lastName: z.string().trim().min(1, "Apellidos requeridos").max(100),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (value) => !value || /^\+?[0-9 ()\-]{8,30}$/.test(value),
      "Teléfono inválido",
    )
    .optional(),
  birthDate: z
    .string()
    .optional()
    .refine(
      (value) =>
        !value ||
        (/^\d{4}-\d{2}-\d{2}$/.test(value) &&
          !Number.isNaN(Date.parse(value)) &&
          new Date(value) <= new Date()),
      "Fecha inválida",
    ),
  regionId: z.number().int().positive("Región requerida"),
  comunaId: z.number().int().positive("Comuna requerida"),
  address: z.string().trim().min(1, "Dirección requerida").max(300),
  active: z.boolean(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
export type BlogFormValues = z.infer<typeof blogFormSchema>;
export type AdminUserFormValues = z.infer<typeof adminUserFormSchema>;
