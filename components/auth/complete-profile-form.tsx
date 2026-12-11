"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import { FieldLabel } from "@/components/dashboard/field-label";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Form,
  FormControl,
  FormError,
  FormField,
  FormItem,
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
import { site } from "@/lib/site";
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
  const [saving, setSaving] = useState(false);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: "onTouched",
    defaultValues: {
      run: user?.run ?? "",
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      phone: "",
      birthDate: user?.birthDate ?? "",
      regionId: 0,
      comunaId: 0,
      address: "",
    },
  });
  const regionId = useWatch({ control: form.control, name: "regionId" });
  const initialized = useRef(false);
  const isStaff = user?.role === "ADMIN" || user?.role === "VENDEDOR";
  const ready = status === "authenticated" && !!user && !isStaff;
  const busy = !ready || saving;

  useEffect(() => {
    if (!isStaff || !user) return;
    router.replace(user.role === "ADMIN" ? "/admin" : "/vendedor");
  }, [isStaff, router, user]);

  useEffect(() => {
    if (status === "anonymous") {
      router.replace("/ingresar?next=/completar-perfil");
    }
  }, [status, router]);

  useEffect(() => {
    if (!user || initialized.current) return;
    initialized.current = true;
    form.reset({
      run: user.run ?? "",
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      phone: "",
      birthDate: user?.birthDate ?? "",
      regionId: 0,
      comunaId: 0,
      address: "",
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
    if (!ready || saving) return;
    setFormError("");
    setSaving(true);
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
      setSaving(false);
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

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-4xl font-extrabold leading-none tracking-[-0.05em]">Completa tu perfil</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Necesitamos estos datos para entregar tus pedidos.
        </p>
      </div>

      <Form {...form}>
        <form className="grid gap-2" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <div className="grid gap-2 sm:grid-cols-2">
            <FormField control={form.control} name="firstName" render={({ field }) => (
              <FormItem><FieldLabel label="Nombre" required /><FormControl><Input disabled={busy} {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="lastName" render={({ field }) => (
              <FormItem><FieldLabel label="Apellidos" required /><FormControl><Input disabled={busy} {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <FormField control={form.control} name="run" render={({ field }) => (
              <FormItem><FieldLabel label="RUN" required /><FormControl><Input disabled={busy} maxLength={9} placeholder="190110222" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem><FieldLabel label="Teléfono" optional /><FormControl><Input disabled={busy} type="tel" placeholder={site.phonePlaceholder} {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <FormField control={form.control} name="birthDate" render={({ field }) => (
              <FormItem><FieldLabel label="Nacimiento" optional /><FormControl><DatePicker disabled={busy} value={field.value} onChange={field.onChange} placeholder="Selecciona tu fecha" /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="regionId" render={({ field }) => (
              <FormItem><FieldLabel label="Región" required />
                <Select disabled={busy} key={`region-${field.value}-${regions.length}`} items={regions.map((region) => ({ value: String(region.id), label: region.name }))} value={field.value ? String(field.value) : undefined} onValueChange={(value) => { field.onChange(Number(value)); form.setValue("comunaId", 0); }}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Región" /></SelectTrigger></FormControl>
                  <SelectContent>{regions.map((region) => <SelectItem key={region.id} value={String(region.id)}>{region.name}</SelectItem>)}</SelectContent>
                </Select><FormMessage />
              </FormItem>
            )} />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <FormField control={form.control} name="comunaId" render={({ field }) => (
              <FormItem><FieldLabel label="Comuna" required />
                <Select disabled={busy || !regionId} key={`comuna-${field.value}-${comunas.length}`} items={comunas.map((comuna) => ({ value: String(comuna.id), label: comuna.name }))} value={field.value ? String(field.value) : undefined} onValueChange={(value) => field.onChange(Number(value))}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Comuna" /></SelectTrigger></FormControl>
                  <SelectContent>{comunas.map((comuna) => <SelectItem key={comuna.id} value={String(comuna.id)}>{comuna.name}</SelectItem>)}</SelectContent>
                </Select><FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="address" render={({ field }) => (
              <FormItem><FieldLabel label="Dirección" required /><FormControl><Input disabled={busy} autoComplete="street-address" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          </div>
          <FormError className="min-h-0" message={formError} />
          <Button type="submit" variant="noShadow" disabled={busy} className="h-auto w-full justify-center border border-border bg-main px-4 py-3.5 font-bold text-main-foreground shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-70">
            {saving ? "Guardando…" : "Guardar perfil"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
