"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { accountApi } from "@/lib/api/account";
import { ApiError } from "@/lib/api/client";
import { ordersApi } from "@/lib/api/orders";
import type { Comuna, Region } from "@/lib/api/types";
import { formatCLP } from "@/lib/format";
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

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shippingRecipient: user?.name ?? "",
      shippingPhone: "",
      shippingAddress: "",
      shippingCity: "Santiago",
      shippingRegionId: 0,
      shippingComunaId: 0,
      notes: "",
      useWallet: false,
    },
  });

  const regionId = useWatch({ control: form.control, name: "shippingRegionId" });
  const useWallet = useWatch({ control: form.control, name: "useWallet" });
  const shippingCost =
    subtotal >= site.freeShippingThreshold || subtotal === 0
      ? 0
      : site.standardShipping;
  const total = subtotal + shippingCost;
  const walletAmount = useWallet ? Math.min(user?.walletBalance ?? 0, total) : 0;
  const gatewayAmount = total - walletAmount;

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
          shippingCity: "Santiago",
          shippingRegionId: address.regionId,
          shippingComunaId: address.comunaId,
          notes: "",
          useWallet: false,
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
        useWallet: values.useWallet,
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
    return (
      <div className="grid place-items-center px-6 py-24 text-muted-foreground">
        <p className="mono-label">Cargando pedido…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 px-6 py-24 text-center">
        <h2 className="text-3xl font-extrabold tracking-[-0.05em]">
          No hay nada que pagar todavía.
        </h2>
        <Link
          href="/catalogo"
          className="border border-border bg-main px-5 py-3 text-sm font-bold"
        >
          Ir al catálogo →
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
                      <Input type="tel" autoComplete="tel" placeholder="+56 9 1234 5678" {...field} />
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
                      <Input autoComplete="address-level2" placeholder="Santiago" {...field} />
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
                        <SelectTrigger className="h-10 border border-border bg-secondary-background text-foreground">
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
                        <SelectTrigger className="h-10 border border-border bg-secondary-background text-foreground">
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
            <FormField
              control={form.control}
              name="useWallet"
              render={({ field }) => (
                <FormItem className="mt-4 gap-1">
                  <div className="flex items-start gap-2.5">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(Boolean(checked))} className="mt-0.5" />
                    </FormControl>
                    <div>
                      <FormLabel className="text-sm font-medium">Usar mi saldo Groove33</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        Disponible: {formatCLP(user?.walletBalance ?? 0)}. Se descontará del total.
                      </p>
                    </div>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </section>

          <section className="p-6 md:p-8">
            <FormError message={formError} />
            <Button
              type="submit"
              variant="noShadow"
              disabled={form.formState.isSubmitting}
              className={cn(
                "h-auto w-full justify-center border border-border bg-main px-6 py-4 text-base font-bold text-main-foreground shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
                form.formState.isSubmitting && "opacity-70",
              )}
            >
              {form.formState.isSubmitting ? "Creando pedido…" : `Pagar ${formatCLP(gatewayAmount)}`}
            </Button>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Pago procesado por Fintoc. Si no está configurado en el backend, se usará el modo demo.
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
                  <div
                    className="grid aspect-square w-14 shrink-0 place-items-center border border-border text-[10px] font-extrabold"
                    style={{ backgroundColor: item.coverColor, color: item.coverTextColor }}
                  >
                    {item.title.slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold leading-tight">{item.title}</p>
                    <p className="mono-label text-muted-foreground">
                      {item.quantity} × {formatCLP(item.finalPrice)}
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
                <span className="font-semibold">{shippingCost === 0 ? "Gratis" : formatCLP(shippingCost)}</span>
              </div>
              {walletAmount > 0 ? (
                <div className="flex items-center justify-between gap-4">
                  <span>Saldo Groove33</span>
                  <span className="font-semibold">-{formatCLP(walletAmount)}</span>
                </div>
              ) : null}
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
