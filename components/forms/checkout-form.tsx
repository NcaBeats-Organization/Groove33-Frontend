"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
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
import { CheckoutSkeleton } from "@/components/ui/skeletons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { accountApi } from "@/lib/api/account";
import { ApiError } from "@/lib/api/client";
import { ordersApi } from "@/lib/api/orders";
import type { Comuna, Region } from "@/lib/api/types";
import { formatCLP } from "@/lib/format";
import { useDelayedLoading } from "@/lib/hooks/use-delayed-loading";
import { useShippingQuote } from "@/lib/hooks/use-shipping-quote";
import { site } from "@/lib/site";
import { selectSubtotal, selectTotalItems, useCartStore } from "@/lib/stores/cart-store";
import { useSessionStore } from "@/lib/stores/session-store";
import { checkoutSchema, type CheckoutValues } from "@/lib/validation/checkout";
import { cn } from "@/lib/utils";

export function CheckoutForm() {
  const router = useRouter();
  const user = useSessionStore((state) => state.user);
  const status = useSessionStore((state) => state.status);
  const items = useCartStore((state) => state.items);
  const hydrated = useCartStore((state) => state.hydrated);
  const subtotal = useCartStore(selectSubtotal);
  const totalItems = useCartStore(selectTotalItems);
  const [regions, setRegions] = useState<Region[]>([]);
  const [comunas, setComunas] = useState<Comuna[]>([]);
  const [formError, setFormError] = useState("");
  const showSkeleton = useDelayedLoading(!hydrated || status === "loading");

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    mode: "onTouched",
    defaultValues: {
      shippingRecipient: user?.name ?? "",
      shippingPhone: "",
      shippingAddress: "",
      shippingCity: "",
      shippingRegionId: 0,
      shippingComunaId: 0,
      notes: "",
    },
  });

  const regionId = useWatch({ control: form.control, name: "shippingRegionId" });
  const quote = useShippingQuote(subtotal);
  const total = subtotal + (quote?.cost ?? 0);

  useEffect(() => {
    void accountApi.regions().then(setRegions).catch(() => setRegions([]));
    void accountApi
      .addresses()
      .then((addresses) => {
        const address = addresses.find((item) => item.isDefault) ?? addresses[0];
        if (!address) return;
        form.reset({
          shippingRecipient: address.recipient ?? user?.name ?? "",
          shippingPhone: address.phone ?? "",
          shippingAddress: address.street,
          shippingCity: address.comunaName,
          shippingRegionId: address.regionId,
          shippingComunaId: address.comunaId,
          notes: "",
        });
      })
      .catch(() => undefined);
  }, [form, user?.name]);

  useEffect(() => {
    if (!regionId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setComunas([]);
      return;
    }
    let active = true;
    void accountApi
      .comunas(regionId)
      .then((items) => {
        if (active) setComunas(items);
      })
      .catch(() => {
        if (active) setComunas([]);
      });
    return () => {
      active = false;
    };
  }, [regionId]);

  async function onSubmit(values: CheckoutValues) {
    setFormError("");
    try {
      const result = await ordersApi.checkout({
        shippingRecipient: values.shippingRecipient,
        shippingPhone: values.shippingPhone || undefined,
        shippingAddress: values.shippingAddress,
        shippingCity: values.shippingCity,
        shippingRegionId: values.shippingRegionId,
        shippingComunaId: values.shippingComunaId,
        notes: values.notes || undefined,
      });
      if (result.redirectUrl) {
        window.location.assign(result.redirectUrl);
      } else {
        router.push(`/pago/exitoso?order=${encodeURIComponent(result.orderNumber)}`);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.errors)) {
          if (field in values) {
            form.setError(field as keyof CheckoutValues, { message });
          }
        }
        if (Object.keys(error.errors).length === 0) setFormError(error.message);
      } else {
        setFormError("No pudimos crear el pedido. Intenta nuevamente.");
      }
    }
  }

  if (status === "anonymous") {
    return (
      <div className="flex flex-col items-center gap-5 px-6 py-24 text-center">
        <p className="mono-label text-muted-foreground">Checkout</p>
        <h2 className="text-4xl font-extrabold tracking-[-0.05em]">
          Inicia sesión para pagar.
        </h2>
        <Link
          href="/ingresar?next=/pago"
          className="border border-border bg-main px-6 py-3.5 text-sm font-bold shadow-[4px_4px_0_#111]"
        >
          Ingresar
        </Link>
      </div>
    );
  }

  if (!hydrated || status === "loading") {
    return showSkeleton ? <CheckoutSkeleton /> : null;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 px-6 py-24 text-center">
        <h2 className="text-3xl font-extrabold tracking-[-0.05em]">
          No hay nada que pagar todavía.
        </h2>
        <Link
          href="/catalogo"
          className="inline-flex items-center gap-2 border border-border bg-main px-5 py-3 text-sm font-bold"
        >
          Ir al catálogo
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid lg:grid-cols-[1fr_380px]" noValidate>
        <div className="min-w-0 border-b border-border lg:border-b-0 lg:border-r">
          <section className="border-b border-border p-6 md:p-8">
            <div className="mb-5 flex items-center gap-3">
              <span className="mono-label border border-border px-2 py-1 text-muted-foreground">01</span>
              <h2 className="text-2xl font-extrabold tracking-[-0.04em]">Contacto y envío</h2>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
              <FormField
                control={form.control}
                name="shippingRecipient"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Nombre completo</FormLabel>
                    <FormControl>
                      <Input autoComplete="name" placeholder="Nombre y apellido" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="shippingPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono (opcional)</FormLabel>
                    <FormControl>
                      <Input type="tel" autoComplete="tel" placeholder={site.phonePlaceholder} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="shippingCity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ciudad</FormLabel>
                    <FormControl>
                      <Input autoComplete="address-level2" placeholder="Ciudad" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="shippingAddress"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Dirección</FormLabel>
                    <FormControl>
                      <Input autoComplete="street-address" placeholder="Calle, número, departamento" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="shippingRegionId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Región</FormLabel>
                    <Select
                      key={`region-${field.value}-${regions.length}`}
                      items={regions.map((region) => ({ value: String(region.id), label: region.name }))}
                      value={field.value ? String(field.value) : undefined}
                      onValueChange={(value) => {
                        field.onChange(Number(value));
                        form.setValue("shippingComunaId", 0);
                      }}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona una región" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {regions.map((region) => (
                          <SelectItem key={region.id} value={String(region.id)}>
                            {region.name}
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
                name="shippingComunaId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Comuna</FormLabel>
                    <Select
                      key={`comuna-${field.value}-${comunas.length}`}
                      items={comunas.map((comuna) => ({ value: String(comuna.id), label: comuna.name }))}
                      value={field.value ? String(field.value) : undefined}
                      onValueChange={(value) => field.onChange(Number(value))}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona una comuna" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {comunas.map((comuna) => (
                          <SelectItem key={comuna.id} value={String(comuna.id)}>
                            {comuna.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </section>

          <section className="border-b border-border p-6 md:p-8">
            <div className="mb-5 flex items-center gap-3">
              <span className="mono-label border border-border px-2 py-1 text-muted-foreground">02</span>
              <h2 className="text-2xl font-extrabold tracking-[-0.04em]">Pago</h2>
            </div>
            <div className="border border-border bg-secondary-background p-4">
              <p className="font-bold">Fintoc · Transferencia bancaria</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Te redirigiremos a Fintoc para completar el pago de forma segura.
              </p>
            </div>
          </section>

          <section className="p-6 md:p-8">
            <FormError message={formError} />
            <Button
              type="submit"
              variant="noShadow"
              disabled={form.formState.isSubmitting || !quote}
              className={cn(
                "h-auto w-full justify-center border border-border bg-main px-6 py-4 text-base font-bold text-main-foreground shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
                form.formState.isSubmitting && "opacity-70",
              )}
            >
              {form.formState.isSubmitting ? "Creando pedido…" : `Pagar ${formatCLP(total)}`}
            </Button>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Pago procesado por Fintoc. Serás redirigido para completar la transferencia.
            </p>
          </section>
        </div>

        <aside className="p-6 md:p-8">
          <div className="sticky top-28 flex flex-col gap-5 border border-border bg-secondary-background p-5">
            <div>
              <p className="mono-label text-muted-foreground">Resumen</p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.04em]">Tu pedido</h2>
            </div>
            <div className="grid gap-4 border-y border-border py-4">
              {items.map((item) => (
                <div key={item.productId} className="flex gap-3">
                  <div className="relative size-14 shrink-0 self-start overflow-hidden border border-border">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={`Portada de ${item.title} de ${item.artist}`}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <div
                        className="grid size-full place-items-center text-[10px] font-extrabold"
                        style={{ backgroundColor: item.coverColor, color: item.coverTextColor }}
                      >
                        {item.title.slice(0, 2)}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold leading-tight">{item.title}</p>
                    <p className="mono-label text-muted-foreground">
                      {item.quantity} × {formatCLP(item.finalPrice)}
                    </p>
                    <p className="mono-label text-muted-foreground">
                      Vendido por {item.sellerName ?? "Groove33"}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">{formatCLP(item.subtotal)}</p>
                </div>
              ))}
            </div>
            <div className="grid gap-2 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span>Subtotal ({totalItems} {totalItems === 1 ? "unidad" : "unidades"})</span>
                <span className="font-semibold">{formatCLP(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>Envío</span>
                <span className="font-semibold">
                  {!quote ? "Calculando…" : quote.cost === 0 ? "Gratis" : formatCLP(quote.cost)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Despacho a domicilio · entrega estimada {quote ? `${quote.estimatedMinDays}–${quote.estimatedMaxDays}` : "2–4"} días hábiles
              </p>
            </div>
            <div className="flex items-end justify-between gap-4 border-t border-border pt-4">
              <span className="mono-label text-muted-foreground">Total</span>
              <span className="text-2xl font-extrabold tracking-[-0.04em]">{formatCLP(total)}</span>
            </div>
          </div>
        </aside>
      </form>
    </Form>
  );
}
