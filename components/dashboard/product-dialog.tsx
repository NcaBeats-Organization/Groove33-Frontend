"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Control, type FieldPath } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ImageUploadField } from "@/components/dashboard/image-upload-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormError,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { adminApi, vendorApi, type ProductPayload } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import type { AdminUser, Category, ProductDetail } from "@/lib/api/types";
import { CONDITION_INFO, CONDITIONS } from "@/lib/product-condition";
import { productFormSchema, type ProductFormValues } from "@/lib/validation/dashboard";

export function ProductDialog({
  role,
  open,
  onOpenChange,
  product,
  categories,
  sellers,
  onSaved,
}: {
  role: "VENDEDOR" | "ADMIN";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: ProductDetail | null;
  categories: Category[];
  sellers: AdminUser[];
  onSaved: () => void;
}) {
  const [formError, setFormError] = useState("");
  const stockLocked = role === "ADMIN" && product != null && product.sellerId != null;
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: defaults(product, categories),
  });

  useEffect(() => {
    if (open) {
      form.reset(defaults(product, categories));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormError("");
    }
  }, [open, product, categories, form]);

  async function onSubmit(values: ProductFormValues) {
    setFormError("");
    if (role === "ADMIN" && !values.sellerId) {
      form.setError("sellerId", { message: "Selecciona un vendedor" });
      return;
    }
    const payload: ProductPayload = {
      ...values,
      description: values.description || undefined,
      salePrice: values.salePrice && values.salePrice > 0 ? values.salePrice : undefined,
      weight: values.weight || undefined,
      rpm: values.rpm,
      releaseYear: values.releaseYear,
      label: values.label || undefined,
      country: values.country || undefined,
      imageUrl: values.imageUrl || undefined,
      sellerId: values.sellerId,
      tracks: product?.tracks ?? [],
    };
    try {
      if (role === "ADMIN") {
        if (product) await adminApi.updateProduct(product.id, payload);
        else await adminApi.createProduct(payload);
      } else {
        if (product) await vendorApi.updateProduct(product.id, payload);
        else await vendorApi.createProduct(payload);
      }
      onSaved();
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.errors)) {
          if (field in values) form.setError(field as keyof ProductFormValues, { message });
        }
        if (Object.keys(error.errors).length === 0) setFormError(error.message);
      } else {
        setFormError("No pudimos guardar el producto.");
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="scrollbar max-h-[calc(100dvh-2rem)] max-w-3xl overflow-y-auto overscroll-contain">
        <p className="mono-label text-muted-foreground">{product ? "Editar" : "Nuevo"} producto</p>
        <DialogTitle className="mt-1 text-2xl font-extrabold tracking-[-0.04em]">
          {product ? product.title : "Agregar disco"}
        </DialogTitle>
        <DialogDescription className="mt-1 text-sm text-muted-foreground">
          {role === "ADMIN"
            ? "Código, precio, stock, categoría y vendedor son obligatorios."
            : "Código, precio, stock y categoría son obligatorios."}
        </DialogDescription>

        <Form {...form}>
          <form className="mt-5 grid gap-2" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <div className="grid gap-2 sm:grid-cols-2">
              <Field control={form.control} name="sku" label="Código producto" />
              <Field control={form.control} name="slug" label="Slug" />
              <Field control={form.control} name="title" label="Nombre" />
              <Field control={form.control} name="artist" label="Artista" />
            </div>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {role === "ADMIN" ? (
              <FormField
                control={form.control}
                name="sellerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vendedor</FormLabel>
                    <Select
                      items={sellers.map((seller) => ({
                        value: String(seller.id),
                        label: sellerLabel(seller),
                      }))}
                      value={field.value ? String(field.value) : undefined}
                      onValueChange={(value) => field.onChange(Number(value))}
                    >
                      <FormControl>
                        <SelectTrigger className="h-10 border border-border bg-secondary-background text-foreground">
                          <SelectValue placeholder="Selecciona un vendedor" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {sellers.map((seller) => (
                          <SelectItem key={seller.id} value={String(seller.id)}>
                            {sellerLabel(seller)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}
            <div className="grid gap-2 sm:grid-cols-3">
              <Field control={form.control} name="price" label="Precio normal" type="number" step="1" />
              <Field control={form.control} name="salePrice" label="Precio oferta (opcional)" type="number" step="1" />
              <Field control={form.control} name="stock" label="Stock" type="number" disabled={stockLocked} />
              <Field control={form.control} name="criticalStock" label="Stock crítico" type="number" disabled={stockLocked} />
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoría</FormLabel>
                    <Select
                      items={categories.map((category) => ({ value: String(category.id), label: category.name }))}
                      value={field.value ? String(field.value) : undefined}
                      onValueChange={(value) => field.onChange(Number(value))}
                    >
                      <FormControl>
                        <SelectTrigger className="h-10 border border-border bg-secondary-background text-foreground">
                          <SelectValue placeholder="Categoría" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={String(category.id)}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="condition"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Condición</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      items={CONDITIONS.map((item) => ({
                        value: item,
                        label: `${item} — ${CONDITION_INFO[item].label}`,
                      }))}
                    >
                      <FormControl><SelectTrigger className="h-10 border border-border bg-secondary-background text-foreground"><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {CONDITIONS.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item} — {CONDITION_INFO[item].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="format"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Formato</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange} items={[
                      { value: 'LP 12"', label: 'LP 12"' }, { value: '7"', label: '7"' },
                      { value: "Doble LP", label: "Doble LP" }, { value: "Box Set", label: "Box Set" },
                    ]}>
                      <FormControl><SelectTrigger className="h-10 border border-border bg-secondary-background text-foreground"><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {['LP 12"', '7"', "Doble LP", "Box Set"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Field control={form.control} name="weight" label="Peso" />
              <Field control={form.control} name="releaseYear" label="Año" type="number" />
              <Field control={form.control} name="label" label="Sello" />
              <Field control={form.control} name="country" label="País" />
              <Field control={form.control} name="coverColor" label="Color portada" />
              <Field control={form.control} name="coverTextColor" label="Color texto" />
              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <ImageUploadField
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    scope="PRODUCT_COVER"
                  />
                )}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Los precios deben terminar en 990. Si defines un precio de oferta,
              el descuento se calcula automáticamente.
            </p>
            {stockLocked ? (
              <p className="text-xs text-muted-foreground">
                El stock de este producto lo administra el vendedor asignado.
              </p>
            ) : null}
            <div className="flex flex-wrap gap-4">
              <CheckboxField control={form.control} name="used" label="Usado" />
              <CheckboxField control={form.control} name="featured" label="Destacado" />
            </div>
            <FormError message={formError} />
            <div className="flex flex-wrap gap-3">
              <Button type="submit" variant="noShadow" disabled={form.formState.isSubmitting} className="h-auto border border-border bg-main px-5 py-3 text-sm font-bold">
                {form.formState.isSubmitting ? "Guardando…" : "Guardar producto"}
              </Button>
              <Button type="button" variant="noShadow" onClick={() => onOpenChange(false)} className="h-auto border border-border bg-background px-5 py-3 text-sm font-bold">
                Cancelar
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function defaults(product?: ProductDetail | null, categories: Category[] = []): ProductFormValues {
  return {
    sku: product?.sku ?? "",
    slug: product?.slug ?? "",
    title: product?.title ?? "",
    artist: product?.artist ?? "",
    description: product?.description ?? "",
    price: product?.price ?? 0,
    salePrice: product?.salePrice ?? 0,
    stock: product?.stock ?? 0,
    criticalStock: product?.criticalStock ?? 0,
    categoryId: product?.categoryId ?? categories[0]?.id ?? 0,
    condition: (product?.condition as ProductFormValues["condition"]) ?? "M",
    format: (product?.format as ProductFormValues["format"]) ?? 'LP 12"',
    weight: product?.weight ?? "",
    rpm: (product?.rpm as ProductFormValues["rpm"]) ?? "33⅓ RPM",
    releaseYear: product?.releaseYear ?? undefined,
    label: product?.label ?? "",
    country: product?.country ?? "",
    coverColor: product?.coverColor ?? "#FF4A1C",
    coverTextColor: product?.coverTextColor ?? "#111111",
    imageUrl: product?.imageUrl ?? "",
    used: product?.used ?? false,
    featured: product?.featured ?? false,
    sellerId: product?.sellerId ?? undefined,
  };
}

function sellerLabel(seller: AdminUser) {
  return (
    seller.companyName ??
    ([seller.firstName, seller.lastName].filter(Boolean).join(" ") ||
      seller.email)
  );
}

function Field({
  control,
  name,
  label,
  type = "text",
  step,
  disabled = false,
}: {
  control: Control<ProductFormValues>;
  name: FieldPath<ProductFormValues>;
  label: string;
  type?: string;
  step?: string;
  disabled?: boolean;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              type={type}
              step={step}
              disabled={disabled}
              {...field}
              value={field.value === undefined || field.value === null ? "" : String(field.value)}
              onChange={(event) =>
                field.onChange(
                  type === "number"
                    ? event.target.value === ""
                      ? undefined
                      : event.target.valueAsNumber
                    : event.target.value,
                )
              }
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function CheckboxField({ control, name, label }: { control: Control<ProductFormValues>; name: FieldPath<ProductFormValues>; label: string }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="gap-1">
          <div className="flex items-center gap-2.5">
            <FormControl>
              <Checkbox checked={Boolean(field.value)} onCheckedChange={(checked) => field.onChange(Boolean(checked))} />
            </FormControl>
            <FormLabel className="text-sm font-medium">{label}</FormLabel>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
