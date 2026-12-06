"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import type { Comuna, Region } from "@/lib/api/types";
import { mapUser, useSessionStore } from "@/lib/stores/session-store";
import { useToastStore } from "@/lib/stores/toast-store";
import { profileSchema, type ProfileValues } from "@/lib/validation/auth";

export function CompleteProfileForm() {
  const router = useRouter();
  const user = useSessionStore((state) => state.user);
  const status = useSessionStore((state) => state.status);
  const setUser = useSessionStore((state) => state.setUser);
  const toast = useToastStore((state) => state.push);
  const [regions, setRegions] = useState<Region[]>([]);
  const [comunas, setComunas] = useState<Comuna[]>([]);
  const [formError, setFormError] = useState("");

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      run: user?.run ?? "",
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      phone: "",
      birthDate: "",
      regionId: 0,
      comunaId: 0,
      address: "",
      newsletterOptIn: user?.newsletterOptIn ?? true,
      priceAlertsOptIn: user?.priceAlertsOptIn ?? false,
    },
  });
  const regionId = useWatch({ control: form.control, name: "regionId" });
  const initialized = useRef(false);
  const isStaff = user?.role === "ADMIN" || user?.role === "VENDEDOR";

  useEffect(() => {
    if (!isStaff || !user) return;
    router.replace(user.role === "ADMIN" ? "/admin" : "/vendedor");
  }, [isStaff, router, user]);

  useEffect(() => {
    if (!user || initialized.current) return;
    initialized.current = true;
    form.reset({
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
    });
  }, [form, user]);

  useEffect(() => {
    void accountApi.regions().then(setRegions).catch(() => setRegions([]));
  }, []);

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

  async function onSubmit(values: ProfileValues) {
    setFormError("");
    try {
      const updated = await authApi.completeProfile({
        ...values,
        birthDate: values.birthDate || undefined,
        phone: values.phone || undefined,
      });
      setUser(mapUser(updated));
      toast({
        title: "Perfil completado",
        message: "Tus datos se guardaron correctamente.",
      });
      router.push("/mi-cuenta");
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.errors)) {
          if (field in values) form.setError(field as keyof ProfileValues, { message });
        }
        if (Object.keys(error.errors).length === 0) setFormError(error.message);
      } else {
        setFormError("No pudimos guardar tu perfil.");
      }
    }
  }

  if (status === "loading") {
    return (
      <div className="flex flex-col gap-3 border border-border bg-secondary-background p-6">
        <p className="mono-label text-muted-foreground">Perfil</p>
        <p className="text-sm text-muted-foreground">Cargando tu cuenta…</p>
      </div>
    );
  }

  if (isStaff) {
    return (
      <div className="flex flex-col gap-3 border border-border bg-secondary-background p-6">
        <p className="mono-label text-muted-foreground">Perfil</p>
        <p className="text-sm text-muted-foreground">Redirigiendo al panel…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col gap-4 border border-border bg-secondary-background p-6">
        <p className="mono-label text-muted-foreground">Perfil</p>
        <h2 className="text-3xl font-extrabold tracking-[-0.04em]">Primero inicia sesión.</h2>
        <Link
          href="/ingresar?next=/completar-perfil"
          className="w-fit border border-border bg-main px-5 py-3 text-sm font-bold"
        >
          Ingresar
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-4xl font-extrabold leading-none tracking-[-0.05em]">Completa tu perfil</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Necesitamos estos datos para entregar tus pedidos y activar tu wallet.
        </p>
      </div>

      <Form {...form}>
        <form className="grid gap-2" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <div className="grid gap-2 sm:grid-cols-2">
            <FormField control={form.control} name="firstName" render={({ field }) => (
              <FormItem><FormLabel>Nombre</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="lastName" render={({ field }) => (
              <FormItem><FormLabel>Apellidos</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          </div>
          <FormField control={form.control} name="run" render={({ field }) => (
            <FormItem><FormLabel>RUN</FormLabel><FormControl><Input maxLength={9} placeholder="190110222" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="phone" render={({ field }) => (
            <FormItem><FormLabel>Teléfono (opcional)</FormLabel><FormControl><Input type="tel" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="birthDate" render={({ field }) => (
            <FormItem><FormLabel>Nacimiento (opcional)</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <div className="grid gap-2 sm:grid-cols-2">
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
          <FormField control={form.control} name="address" render={({ field }) => (
            <FormItem><FormLabel>Dirección</FormLabel><FormControl><Input autoComplete="street-address" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="newsletterOptIn" render={({ field }) => (
            <FormItem className="gap-1"><div className="flex items-center gap-2.5"><FormControl><Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(Boolean(checked))} /></FormControl><FormLabel className="text-sm font-medium">Recibir novedades del blog</FormLabel></div><FormMessage /></FormItem>
          )} />
          <FormError message={formError} />
          <Button type="submit" variant="noShadow" disabled={form.formState.isSubmitting} className="h-auto w-full justify-center border border-border bg-main px-4 py-3.5 font-bold text-main-foreground shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-70">
            {form.formState.isSubmitting ? "Guardando…" : "Guardar perfil"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
