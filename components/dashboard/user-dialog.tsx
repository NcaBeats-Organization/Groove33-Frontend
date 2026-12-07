"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Control, type FieldPath } from "react-hook-form";

import { Button } from "@/components/ui/button";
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
import { adminApi, type AdminUserPayload } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import type { AdminUser } from "@/lib/api/types";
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
  const [formError, setFormError] = useState("");
  const form = useForm<AdminUserFormValues>({
    resolver: zodResolver(adminUserFormSchema),
    defaultValues: defaults(user),
  });

  useEffect(() => {
    if (!open) return;
    form.reset(defaults(user));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFormError("");
  }, [open, user, form]);

  async function onSubmit(values: AdminUserFormValues) {
    setFormError("");
    const payload: AdminUserPayload = {
      ...values,
      password: values.password || undefined,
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
          Datos principales de la cuenta. El resto se completa desde Mi cuenta.
        </DialogDescription>

        <Form {...form}>
          <form className="mt-5 grid gap-2" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <div className="grid gap-2 sm:grid-cols-2">
              <SimpleField control={form.control} name="firstName" label="Nombre" />
              <SimpleField control={form.control} name="lastName" label="Apellidos" />
              <SimpleField control={form.control} name="email" label="Email" type="email" />
              <SimpleField control={form.control} name="password" label={user ? "Nueva contraseña (opcional)" : "Contraseña"} type="password" />
              <SimpleField control={form.control} name="run" label="RUN" />
              <FormField control={form.control} name="role" render={({ field }) => (
                <FormItem><FormLabel>Tipo de usuario</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange} items={[
                    { value: "CLIENTE", label: "Cliente" }, { value: "VENDEDOR", label: "Vendedor" },
                    { value: "ADMIN", label: "Administrador" },
                  ]}>
                    <FormControl><SelectTrigger className="h-10 border border-border bg-secondary-background text-foreground"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>{["CLIENTE", "VENDEDOR", "ADMIN"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )} />
            </div>
            <div className="flex flex-wrap gap-4">
              <CheckboxField control={form.control} name="active" label="Usuario activo" />
            </div>
            <FormError message={formError} />
            <div className="flex flex-wrap gap-3">
              <Button type="submit" variant="noShadow" disabled={form.formState.isSubmitting} className="h-auto border border-border bg-main px-5 py-3 text-sm font-bold">
                {form.formState.isSubmitting ? "Guardando…" : "Guardar usuario"}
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

function defaults(user?: AdminUser | null): AdminUserFormValues {
  return {
    email: user?.email ?? "",
    password: "",
    role: user?.role ?? "CLIENTE",
    run: user?.run ?? "",
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    active: user?.active ?? true,
  };
}

function SimpleField({ control, name, label, type = "text" }: { control: Control<AdminUserFormValues>; name: FieldPath<AdminUserFormValues>; label: string; type?: string }) {
  return (
    <FormField control={control} name={name} render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input type={type} {...field} value={String(field.value ?? "")} />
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
