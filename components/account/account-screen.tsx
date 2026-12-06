"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import { UserAvatar } from "@/components/auth/user-avatar";
import { Container } from "@/components/layout/container";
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
import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { ordersApi } from "@/lib/api/orders";
import type {
  Address,
  Comuna,
  Order,
  ProductSummary,
  Region,
  Wallet,
} from "@/lib/api/types";
import { formatCLP } from "@/lib/format";
import { mapUser, useSessionStore } from "@/lib/stores/session-store";
import { useToastStore } from "@/lib/stores/toast-store";
import type { SessionUser } from "@/lib/types";
import { profileSchema, type ProfileValues } from "@/lib/validation/auth";
import { cn } from "@/lib/utils";

const statusLabels: Record<string, string> = {
  PENDING_PAYMENT: "Pendiente de pago",
  PAID: "Pagado",
  PREPARING: "Preparando",
  SHIPPED: "En camino",
  DELIVERED: "Entregado",
  PAYMENT_FAILED: "Pago fallido",
  CANCELLED: "Cancelado",
  REFUNDED: "Reembolsado",
};

const sidebarLinks = [
  { href: "#resumen", label: "Resumen" },
  { href: "#wallet", label: "Mi wallet" },
  { href: "#pedidos", label: "Pedidos" },
  { href: "#deseos", label: "Lista de deseos" },
  { href: "#datos", label: "Datos personales" },
  { href: "#cuenta", label: "Cuenta y preferencias" },
];

export function AccountScreen() {
  const user = useSessionStore((state) => state.user);
  const status = useSessionStore((state) => state.status);

  if (status === "loading") {
    return (
      <Container>
        <div className="grid min-h-[50vh] place-items-center px-6 py-20">
          <p className="mono-label text-muted-foreground">Cargando tu cuenta…</p>
        </div>
      </Container>
    );
  }

  if (!user) return <SignedOutScreen />;

  return <AccountContent user={user} />;
}

function SignedOutScreen() {
  return (
    <Container>
      <div className="grid min-h-[60vh] place-items-center px-6 py-20 text-center">
        <div className="max-w-xl">
          <p className="mono-label text-muted-foreground">Mi cuenta</p>
          <h1 className="display-title mt-3">Ingresa para ver tu perfil.</h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Inicia sesión con Google o con tu email para revisar tus pedidos,
            pagos pendientes, lista de deseos y datos personales.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/ingresar" className="border border-border bg-main px-5 py-3 text-sm font-bold">
              Ingresar
            </Link>
            <Link href="/crear-cuenta" className="border border-border bg-background px-5 py-3 text-sm font-bold">
              Crear cuenta
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
}

function AccountContent({ user }: { user: SessionUser }) {
  const router = useRouter();
  const signOut = useSessionStore((state) => state.signOut);
  const setUser = useSessionStore((state) => state.setUser);
  const toast = useToastStore((state) => state.push);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [wishlist, setWishlist] = useState<ProductSummary[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [comunas, setComunas] = useState<Comuna[]>([]);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      run: user.run ?? "",
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      phone: "",
      birthDate: "",
      regionId: 0,
      comunaId: 0,
      address: "",
      newsletterOptIn: user.newsletterOptIn,
      priceAlertsOptIn: user.priceAlertsOptIn,
    },
  });
  const regionId = useWatch({ control: form.control, name: "regionId" });

  useEffect(() => {
    let active = true;
    void Promise.all([
      ordersApi.mine(0, 20),
      accountApi.wallet(),
      accountApi.wishlist(),
      accountApi.addresses(),
      accountApi.regions(),
    ])
      .then(([ordersPage, walletData, wishlistData, addressesData, regionsData]) => {
        if (!active) return;
        setOrders(ordersPage.content);
        setWallet(walletData);
        setWishlist(wishlistData);
        setAddresses(addressesData);
        setRegions(regionsData);
        const address = addressesData.find((item) => item.isDefault) ?? addressesData[0];
        form.reset({
          run: user.run ?? "",
          firstName: user.firstName ?? "",
          lastName: user.lastName ?? "",
          phone: address?.phone ?? "",
          birthDate: "",
          regionId: address?.regionId ?? 0,
          comunaId: address?.comunaId ?? 0,
          address: address?.street ?? "",
          newsletterOptIn: user.newsletterOptIn,
          priceAlertsOptIn: user.priceAlertsOptIn,
        });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [
    form,
    user.run,
    user.firstName,
    user.lastName,
    user.newsletterOptIn,
    user.priceAlertsOptIn,
  ]);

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

  async function saveProfile(values: ProfileValues) {
    setFormError("");
    try {
      const updated = await authApi.completeProfile({
        ...values,
        birthDate: values.birthDate || undefined,
        phone: values.phone || undefined,
      });
      setUser(mapUser(updated));
      toast({
        title: "Datos actualizados",
        message: "Tus datos personales se actualizaron.",
      });
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.errors)) {
          if (field in values) form.setError(field as keyof ProfileValues, { message });
        }
        if (Object.keys(error.errors).length === 0) setFormError(error.message);
      } else {
        setFormError("No pudimos guardar tus datos.");
      }
    }
  }

  async function handleSignOut() {
    setBusy(true);
    await signOut();
    router.push("/");
  }

  async function handleDelete() {
    if (!window.confirm("¿Eliminar tu cuenta? Esta acción no se puede deshacer.")) return;
    setBusy(true);
    try {
      await authApi.deleteAccount();
      setUser(null);
      router.push("/");
    } catch {
      toast({
        title: "No se pudo eliminar la cuenta",
        message: "No pudimos eliminar tu cuenta.",
        variant: "destructive",
      });
      setBusy(false);
    }
  }

  const firstName = user.firstName || user.name.split(/\s+/)[0];
  const pendingPayments = orders.filter((order) => order.status === "PENDING_PAYMENT").length;
  const defaultAddress = addresses.find((address) => address.isDefault) ?? addresses[0];

  return (
    <Container>
      <div className="grid lg:grid-cols-[260px_1fr]">
        <aside className="min-w-0 border-b border-border lg:border-b-0 lg:border-r">
          <nav aria-label="Cuenta" className="flex overflow-x-auto lg:flex-col">
            {sidebarLinks.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={index === 0 ? "page" : undefined}
                className={cn(
                  "shrink-0 whitespace-nowrap border-r border-border px-5 py-4 font-medium last:border-r-0 hover:bg-secondary-background lg:border-r-0 lg:border-b",
                  index === 0 && "bg-main font-bold hover:bg-main",
                )}
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleSignOut}
              disabled={busy}
              className="shrink-0 whitespace-nowrap border-r border-border px-5 py-4 text-left font-medium last:border-r-0 hover:bg-secondary-background disabled:opacity-60 lg:border-r-0 lg:border-b"
            >
              Cerrar sesión
            </button>
          </nav>
        </aside>

        <div className="min-w-0">
          <section id="resumen" className="flex flex-wrap items-center gap-6 border-b border-border px-6 py-10 md:px-8">
            <UserAvatar user={user} size={96} className="shadow-[4px_4px_0_#FF4A1C]" />
            <div className="flex w-full min-w-0 flex-col gap-1.5 sm:w-auto">
              <span className="mono-label text-muted-foreground">Mi cuenta</span>
              <h1 className="text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
                Hola, {firstName}.
              </h1>
              <span className="break-words text-muted-foreground">
                {user.email} · Cliente desde {user.createdAt ? new Date(user.createdAt).getFullYear() : 2026}
              </span>
            </div>
          </section>

          <section className="grid grid-cols-1 border-b border-border sm:grid-cols-3">
            <Stat label="Pedidos" value={orders.length} />
            <Stat label="Pagos pendientes" value={pendingPayments} />
            <Stat label="Favoritos" value={wishlist.length} />
          </section>

          <section id="wallet" className="border-b border-border px-6 py-8 md:px-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="mono-label text-muted-foreground">Mi wallet</p>
                <h2 className="mt-1 text-[1.75rem] font-extrabold tracking-[-0.04em]">Saldo Groove33</h2>
              </div>
              <span className="text-3xl font-extrabold tracking-[-0.05em]">
                {formatCLP(wallet?.balance ?? user.walletBalance)}
              </span>
            </div>
            <div className="mt-5 overflow-x-auto border border-border">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <thead className="bg-secondary-background">
                  <tr className="border-b border-border text-left">
                    <th className="p-3 mono-label text-muted-foreground">Fecha</th>
                    <th className="p-3 mono-label text-muted-foreground">Movimiento</th>
                    <th className="p-3 mono-label text-muted-foreground">Monto</th>
                    <th className="p-3 mono-label text-muted-foreground">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {(wallet?.transactions ?? []).map((transaction) => (
                    <tr key={transaction.id} className="border-b border-border last:border-b-0">
                      <td className="p-3 text-muted-foreground">
                        {new Intl.DateTimeFormat("es-CL").format(new Date(transaction.createdAt))}
                      </td>
                      <td className="p-3">{transaction.description ?? transaction.type}</td>
                      <td className={cn("p-3 font-bold", transaction.amount < 0 ? "text-main" : "")}>
                        {transaction.amount > 0 ? "+" : ""}
                        {formatCLP(transaction.amount)}
                      </td>
                      <td className="p-3">{formatCLP(transaction.balanceAfter)}</td>
                    </tr>
                  ))}
                  {!wallet?.transactions?.length ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-muted-foreground">
                        Todavía no hay movimientos.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>

          <section id="pedidos" className="border-b border-border px-6 py-8 md:px-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="text-[1.75rem] font-extrabold tracking-[-0.04em]">Pedidos recientes</h2>
              <span className="mono-label text-muted-foreground">Últimos {orders.length}</span>
            </div>
            <div className="mt-5 grid gap-3">
              {orders.slice(0, 6).map((order) => (
                <div key={order.id} className="grid gap-3 border border-border p-4 sm:grid-cols-[130px_1fr_150px_120px] sm:items-center">
                  <span className="mono-label text-muted-foreground">#{order.orderNumber}</span>
                  <span className="font-semibold">
                    {order.items.map((item) => `${item.artist} — ${item.title}`).join(" · ")}
                  </span>
                  <span className="mono-label text-muted-foreground">
                    {new Intl.DateTimeFormat("es-CL").format(new Date(order.createdAt))}
                  </span>
                  <span className="mono-label border border-border bg-secondary-background px-2.5 py-1.5 text-center">
                    {statusLabels[order.status] ?? order.status}
                  </span>
                </div>
              ))}
              {orders.length === 0 ? <p className="text-muted-foreground">Aún no tienes pedidos.</p> : null}
            </div>
          </section>

          <section id="deseos" className="border-b border-border px-6 py-8 md:px-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="text-[1.75rem] font-extrabold tracking-[-0.04em]">Lista de deseos</h2>
              <span className="mono-label text-muted-foreground">{wishlist.length} discos</span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {wishlist.map((product) => (
                <Link key={product.id} href={`/discos/${product.slug}`} className="group flex flex-col border border-border bg-background">
                  <div
                    className="flex aspect-square flex-col justify-between p-4"
                    style={{ backgroundColor: product.coverColor, color: product.coverTextColor }}
                  >
                    <span className="mono-label">{product.sku}</span>
                    <strong className="text-[clamp(1.4rem,2.5vw,2rem)] leading-[0.9] tracking-[-0.04em]">
                      {product.title}
                    </strong>
                    <span className="text-sm font-semibold">{product.artist}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-border p-3">
                    <span className="mono-label text-muted-foreground">{product.categoryName}</span>
                    <strong className="text-sm">{formatCLP(product.finalPrice)}</strong>
                  </div>
                </Link>
              ))}
              {wishlist.length === 0 ? <p className="text-muted-foreground">Tu lista está vacía.</p> : null}
            </div>
          </section>

          <section id="datos" className="border-b border-border px-6 py-8 md:px-8">
            <h2 className="text-[1.75rem] font-extrabold tracking-[-0.04em]">Datos personales</h2>
            <Form {...form}>
              <form className="mt-5 grid gap-2" onSubmit={form.handleSubmit(saveProfile)} noValidate>
                <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
                  <FormField control={form.control} name="firstName" render={({ field }) => (
                    <FormItem><FormLabel>Nombre</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="lastName" render={({ field }) => (
                    <FormItem><FormLabel>Apellidos</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="run" render={({ field }) => (
                    <FormItem><FormLabel>RUN</FormLabel><FormControl><Input maxLength={9} {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem><FormLabel>Teléfono</FormLabel><FormControl><Input type="tel" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="birthDate" render={({ field }) => (
                    <FormItem><FormLabel>Nacimiento</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="address" render={({ field }) => (
                    <FormItem><FormLabel>Dirección</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="regionId" render={({ field }) => (
                    <FormItem><FormLabel>Región</FormLabel>
                      <Select key={`region-${field.value}-${regions.length}`} items={regions.map((region) => ({ value: String(region.id), label: region.name }))} value={field.value ? String(field.value) : undefined} onValueChange={(value) => { field.onChange(Number(value)); form.setValue("comunaId", 0); }}>
                        <FormControl><SelectTrigger className="h-10 border border-border bg-secondary-background text-foreground"><SelectValue placeholder="Región" /></SelectTrigger></FormControl>
                        <SelectContent>{regions.map((region) => <SelectItem key={region.id} value={String(region.id)}>{region.name}</SelectItem>)}</SelectContent>
                      </Select><FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="comunaId" render={({ field }) => (
                    <FormItem><FormLabel>Comuna</FormLabel>
                      <Select key={`comuna-${field.value}-${comunas.length}`} items={comunas.map((comuna) => ({ value: String(comuna.id), label: comuna.name }))} value={field.value ? String(field.value) : undefined} onValueChange={(value) => field.onChange(Number(value))}>
                        <FormControl><SelectTrigger className="h-10 border border-border bg-secondary-background text-foreground"><SelectValue placeholder="Comuna" /></SelectTrigger></FormControl>
                        <SelectContent>{comunas.map((comuna) => <SelectItem key={comuna.id} value={String(comuna.id)}>{comuna.name}</SelectItem>)}</SelectContent>
                      </Select><FormMessage />
                    </FormItem>
                  )} />
                </div>
                <div className="grid gap-1">
                  <FormField control={form.control} name="newsletterOptIn" render={({ field }) => (
                    <FormItem className="gap-1"><div className="flex items-center gap-2.5"><FormControl><Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(Boolean(checked))} /></FormControl><FormLabel className="text-sm font-medium">Recibir novedades del blog</FormLabel></div><FormMessage /></FormItem>
                  )} />
                </div>
                <FormError message={formError} />
                <button type="submit" disabled={form.formState.isSubmitting} className="w-fit border border-border bg-main px-6 py-3.5 text-sm font-bold shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-70">
                  {form.formState.isSubmitting ? "Guardando…" : "Guardar cambios"}
                </button>
              </form>
            </Form>
            {defaultAddress ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Dirección principal: {defaultAddress.street}, {defaultAddress.comunaName}, {defaultAddress.regionName}
              </p>
            ) : null}
          </section>

          <section id="cuenta" className="border-b border-border px-6 py-8 md:px-8">
            <h2 className="text-[1.75rem] font-extrabold tracking-[-0.04em]">Cuenta y preferencias</h2>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border border-border bg-[#fff] p-4">
              <div>
                <strong>{user.provider === "google" ? "Conectada con Google" : "Cuenta con email"}</strong>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <button type="button" onClick={handleSignOut} className="border border-border px-4 py-2.5 text-sm font-semibold hover:bg-secondary-background">
                Cerrar sesión
              </button>
            </div>
          </section>

          <section className="px-6 py-8 md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border border-border p-5">
              <div className="max-w-[520px] leading-relaxed">
                <strong>Eliminar cuenta</strong>
                <p className="text-muted-foreground">Se borrarán tus datos personales. Esta acción no se puede deshacer.</p>
              </div>
              <button type="button" onClick={handleDelete} disabled={busy} className="border border-border px-5 py-3 text-sm font-bold hover:bg-main disabled:opacity-60">
                Eliminar mi cuenta
              </button>
            </div>
          </section>
        </div>
      </div>
    </Container>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1.5 border-b border-border px-6 py-6 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0 md:px-8">
      <span className="mono-label text-muted-foreground">{label}</span>
      <strong className="text-5xl leading-none tracking-[-0.05em]">{value}</strong>
    </div>
  );
}
