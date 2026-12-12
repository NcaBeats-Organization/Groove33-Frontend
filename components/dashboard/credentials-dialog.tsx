"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { FieldLabel } from "@/components/dashboard/field-label";
import { Button } from "@/components/ui/button";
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
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { mapUser, useSessionStore } from "@/lib/stores/session-store";
import { useToastStore } from "@/lib/stores/toast-store";
import { credentialsSchema, type CredentialsValues } from "@/lib/validation/auth";

export function CredentialsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const user = useSessionStore((state) => state.user);
  const setUser = useSessionStore((state) => state.setUser);
  const toast = useToastStore((state) => state.push);
  const [formError, setFormError] = useState("");
  const form = useForm<CredentialsValues>({
    resolver: zodResolver(credentialsSchema),
    mode: "onTouched",
    defaultValues: {
      email: user?.email ?? "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      email: user?.email ?? "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFormError("");
  }, [open, user, form]);

  async function onSubmit(values: CredentialsValues) {
    setFormError("");
    try {
      const updated = await authApi.updateCredentials({
        email: values.email,
        currentPassword: values.currentPassword,
        newPassword: values.newPassword || undefined,
      });
      setUser(mapUser(updated));
      toast({
        title: "Datos de acceso actualizados",
        message: "Tu email y contraseña quedaron actualizados.",
      });
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.errors)) {
          if (field === "email" || field === "currentPassword" || field === "newPassword") {
            form.setError(field, { message });
          }
        }
        if (Object.keys(error.errors).length === 0) setFormError(error.message);
      } else {
        setFormError("No pudimos actualizar tus datos de acceso.");
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <p className="mono-label text-muted-foreground">Mi perfil</p>
        <DialogTitle className="mt-1 text-2xl font-extrabold tracking-[-0.04em]">
          Datos de acceso
        </DialogTitle>
        <DialogDescription className="mt-1 text-sm text-muted-foreground">
          Solo email y contraseña. El rol y el estado se gestionan fuera del panel.
        </DialogDescription>

        <Form {...form}>
          <form className="mt-5 grid gap-3" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FieldLabel label="Email" required />
                  <FormControl>
                    <Input type="email" autoComplete="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="currentPassword"
              render={({ field }) => (
                <FormItem>
                  <FieldLabel label="Contraseña actual" required />
                  <FormControl>
                    <PasswordInput autoComplete="current-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel label="Nueva contraseña" optional />
                    <FormControl>
                      <PasswordInput autoComplete="new-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel label="Confirmar contraseña" optional />
                    <FormControl>
                      <PasswordInput autoComplete="new-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormError message={formError} />
            <div className="flex flex-wrap gap-3">
              <Button
                type="submit"
                variant="noShadow"
                disabled={form.formState.isSubmitting}
                className="h-auto bg-main px-5 py-3 text-sm font-bold"
              >
                {form.formState.isSubmitting ? "Guardando…" : "Guardar credenciales"}
              </Button>
              <Button
                type="button"
                variant="noShadow"
                onClick={() => onOpenChange(false)}
                className="h-auto bg-background px-5 py-3 text-sm font-bold"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
