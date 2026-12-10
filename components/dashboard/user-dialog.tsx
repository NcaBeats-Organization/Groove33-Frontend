"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type Control, type FieldPath } from "react-hook-form";

import { FieldLabel } from "@/components/dashboard/field-label";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Checkbox } from "@/components/ui/checkbox";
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
import { accountApi } from "@/lib/api/account";
import { adminApi, type AdminUserPayload } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import type { AdminUser, Comuna, Region } from "@/lib/api/types";
import { adminUserFormSchema, type AdminUserFormValues } from "@/lib/validation/dashboard";

export function UserDialog({
  open,
  onOpenChange,
  user,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: AdminUser | null;
  onSaved: () => void;
}) {
  const [regions, setRegions] = useState<Region[]>([]);
  const [comunas, setComunas] = useState<Comuna[]>([]);
  const [formError, setFormError] = useState("");
  const form = useForm<AdminUserFormValues>({
    resolver: zodResolver(adminUserFormSchema),
    mode: "onTouched",
    defaultValues: defaults(user),
  });
  const regionId = useWatch({ control: form.control, name: "regionId" });

  useEffect(() => {
    if (!open) return;
    form.reset(defaults(user));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFormError("");
    void accountApi.regions().then(setRegions).catch(() => setRegions([]));
  }, [open, user, form]);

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

  async function onSubmit(values: AdminUserFormValues) {
    setFormError("");
    if (!user && !values.password) {
      form.setError("password", { message: "Contraseña requerida" });
      return;
    }
    const payload: AdminUserPayload = {
      ...values,
      password: values.password || undefined,
      phone: values.phone || undefined,
      birthDate: values.birthDate || undefined,
      newsletterOptIn: user?.newsletterOptIn ?? false,
      priceAlertsOptIn: user?.priceAlertsOptIn ?? false,
    };
    try {
      if (user) await adminApi.updateUser(user.id, payload);
      else await adminApi.createUser(payload);
      onSaved();
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.errors)) {
          if (field in values) form.setError(field as keyof AdminUserFormValues, { message });
        }
        if (Object.keys(error.errors).length === 0) setFormError(error.message);
      } else {
        setFormError("No pudimos guardar el usuario.");
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="scrollbar max-h-[calc(100dvh-2rem)] max-w-2xl overflow-y-auto overscroll-contain">
        <p className="mono-label text-muted-foreground">{user ? "Editar" : "Nuevo"} usuario</p>
        <DialogTitle className="mt-1 text-2xl font-extrabold tracking-[-0.04em]">
          {user ? user.email : "Crear usuario"}
        </DialogTitle>
        <DialogDescription className="mt-1 text-sm text-muted-foreground">
          Datos de la cuenta y dirección principal.
        </DialogDescription>

        <Form {...form}>
          <form className="mt-5 grid gap-2" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <div className="grid gap-2 sm:grid-cols-2">
              <SimpleField control={form.control} name="firstName" label="Nombre" required />
              <SimpleField control={form.control} name="lastName" label="Apellidos" required />
              <SimpleField control={form.control} name="email" label="Email" type="email" required />
              <SimpleField control={form.control} name="password" label={user ? "Nueva contraseña" : "Contraseña"} type="password" required={!user} optional={Boolean(user)} />
              <SimpleField control={form.control} name="run" label="RUN" required />
              <SimpleField control={form.control} name="phone" label="Teléfono" optional />
              <SimpleField control={form.control} name="birthDate" label="Nacimiento" date optional />
              <FormField control={form.control} name="role" render={({ field }) => (
                <FormItem><FieldLabel label="Tipo de usuario" required />
                  <Select value={field.value} onValueChange={field.onChange} items={[
                    { value: "CLIENTE", label: "Cliente" }, { value: "VENDEDOR", label: "Vendedor" },
                    { value: "ADMIN", label: "Administrador" },
                  ]}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>{["CLIENTE", "VENDEDOR", "ADMIN"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="regionId" render={({ field }) => (
                <FormItem><FieldLabel label="Región" required />
                  <Select key={`region-${field.value}-${regions.length}`} items={regions.map((region) => ({ value: String(region.id), label: region.name }))} value={field.value ? String(field.value) : undefined} onValueChange={(value) => { field.onChange(Number(value)); form.setValue("comunaId", 0); }}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Región" /></SelectTrigger></FormControl>
                    <SelectContent>{regions.map((region) => <SelectItem key={region.id} value={String(region.id)}>{region.name}</SelectItem>)}</SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="comunaId" render={({ field }) => (
                <FormItem><FieldLabel label="Comuna" required />
                  <Select key={`comuna-${field.value}-${comunas.length}`} items={comunas.map((comuna) => ({ value: String(comuna.id), label: comuna.name }))} value={field.value ? String(field.value) : undefined} onValueChange={(value) => field.onChange(Number(value))}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Comuna" /></SelectTrigger></FormControl>
                    <SelectContent>{comunas.map((comuna) => <SelectItem key={comuna.id} value={String(comuna.id)}>{comuna.name}</SelectItem>)}</SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )} />
            </div>
            <SimpleField control={form.control} name="address" label="Dirección" required />
            <div className="flex flex-wrap gap-4">
              <CheckboxField control={form.control} name="active" label="Usuario activo" />
            </div>
            <FormError message={formError} />
            <div className="flex flex-wrap gap-3">
              <Button type="submit" variant="noShadow" disabled={form.formState.isSubmitting} className="h-auto bg-main px-5 py-3 text-sm font-bold">
                {form.formState.isSubmitting ? "Guardando…" : "Guardar usuario"}
              </Button>
              <Button type="button" variant="noShadow" onClick={() => onOpenChange(false)} className="h-auto bg-background px-5 py-3 text-sm font-bold">
                Cancelar
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function defaults(user?: AdminUser | null): AdminUserFormValues {
  return {
    email: user?.email ?? "",
    password: "",
    role: user?.role ?? "CLIENTE",
    run: user?.run ?? "",
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    phone: user?.phone ?? "",
    birthDate: "",
    regionId: user?.regionId ?? 0,
    comunaId: user?.comunaId ?? 0,
    address: user?.address ?? "",
    active: user?.active ?? true,
  };
}

function SimpleField({
  control,
  name,
  label,
  type = "text",
  date = false,
  required = false,
  optional = false,
}: {
  control: Control<AdminUserFormValues>;
  name: FieldPath<AdminUserFormValues>;
  label: string;
  type?: string;
  date?: boolean;
  required?: boolean;
  optional?: boolean;
}) {
  return (
    <FormField control={control} name={name} render={({ field }) => (
      <FormItem>
        <FieldLabel label={label} required={required} optional={optional} />
        <FormControl>
          {date ? (
            <DatePicker
              value={String(field.value ?? "")}
              onChange={field.onChange}
              placeholder="Selecciona una fecha"
            />
          ) : (
            <Input type={type} {...field} value={String(field.value ?? "")} />
          )}
        </FormControl>
        <FormMessage />
      </FormItem>
    )} />
  );
}

function CheckboxField({ control, name, label }: { control: Control<AdminUserFormValues>; name: FieldPath<AdminUserFormValues>; label: string }) {
  return (
    <FormField control={control} name={name} render={({ field }) => (
      <FormItem className="gap-1"><div className="flex items-center gap-2.5"><FormControl><Checkbox checked={Boolean(field.value)} onCheckedChange={(checked) => field.onChange(Boolean(checked))} /></FormControl><FormLabel className="text-sm font-medium">{label}</FormLabel></div><FormMessage /></FormItem>
    )} />
  );
}
