import { z } from "zod";

import { ALLOWED_EMAIL_REGEX, isValidRun } from "@/lib/validation/auth";

const requiredImageUrl = z
  .string()
  .trim()
  .min(1, "Imagen requerida")
  .max(500, "Máximo 500 caracteres")
  .refine(
    (value) => !value || /^https?:\/\/\S+$/i.test(value),
    "Debe ser una URL http/https válida",
  );

export const productFormSchema = z.object({
  title: z.string().trim().min(1, "Nombre requerido").max(100, "Máximo 100 caracteres"),
  artist: z.string().trim().min(1, "Artista requerido").max(100, "Máximo 100 caracteres"),
  description: z.string().trim().max(500, "Máximo 500 caracteres").optional(),
  price: z.number().positive("El precio debe ser mayor a cero"),
  salePrice: z.number().min(0, "Precio de oferta inválido").optional(),
  stock: z.number().int().min(0, "Stock inválido"),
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
  imageUrl: requiredImageUrl,
  used: z.boolean(),
  sellerId: z.number().int().positive().optional(),
  tracks: z
    .array(
      z.object({
        side: z.string().trim().min(1, "Lado requerido").max(2, "Lado inválido"),
        title: z.string().trim().min(1, "Título requerido").max(200, "Máximo 200 caracteres"),
        duration: z.string().trim().max(10, "Duración inválida").optional(),
      }),
    ),
})
  .refine(
    (values) => !values.salePrice || values.salePrice < values.price,
    {
      path: ["salePrice"],
      message: "El precio de oferta debe ser menor al precio normal",
    },
  );

export const blogFormSchema = z.object({
  title: z.string().trim().min(1, "Título requerido").max(200),
  excerpt: z.string().trim().min(1, "Descripción requerida").max(500, "Máximo 500 caracteres"),
  coverColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color inválido"),
  coverTextColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color inválido"),
  imageUrl: requiredImageUrl,
  content: z.string().trim().min(1, "Agrega contenido"),
});

export const adminUserFormSchema = z
  .object({
    isVendor: z.boolean(),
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
    run: z.string().trim().min(7, "RUN/RUT inválido").max(9, "RUN/RUT inválido").refine(isValidRun, "RUN/RUT inválido"),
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
    companyName: z.string().trim().max(120, "Máximo 120 caracteres").optional(),
    regionId: z.number().int().min(0),
    comunaId: z.number().int().min(0),
    address: z.string().trim().max(300, "Máximo 300 caracteres"),
    active: z.boolean(),
  })
  .superRefine((values, context) => {
    if (values.isVendor) {
      if (!values.companyName) {
        context.addIssue({
          code: "custom",
          path: ["companyName"],
          message: "Nombre de tienda requerido",
        });
      }
      if (!values.phone) {
        context.addIssue({
          code: "custom",
          path: ["phone"],
          message: "Teléfono requerido",
        });
      }
      return;
    }
    if (!values.regionId) {
      context.addIssue({
        code: "custom",
        path: ["regionId"],
        message: "Región requerida",
      });
    }
    if (!values.comunaId) {
      context.addIssue({
        code: "custom",
        path: ["comunaId"],
        message: "Comuna requerida",
      });
    }
    if (!values.address) {
      context.addIssue({
        code: "custom",
        path: ["address"],
        message: "Dirección requerida",
      });
    }
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;
export type BlogFormValues = z.infer<typeof blogFormSchema>;
export type AdminUserFormValues = z.infer<typeof adminUserFormSchema>;
