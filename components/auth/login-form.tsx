"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { SignedInPanel } from "@/components/auth/signed-in-panel";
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
import { Label } from "@/components/ui/label";
import { authApi, googleOAuthUrl } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { mapUser, useSessionStore } from "@/lib/stores/session-store";
import { loginSchema, type LoginValues } from "@/lib/validation/auth";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const router = useRouter();
  const user = useSessionStore((state) => state.user);
  const setUser = useSessionStore((state) => state.setUser);
  const [remember, setRemember] = useState(true);
  const [formError, setFormError] = useState("");

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("error")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormError("No pudimos completar el inicio de sesión con Google. Intenta nuevamente.");
    }
  }, []);

  async function onSubmit(values: LoginValues) {
    setFormError("");
    try {
      const result = await authApi.login(values);
      setUser(mapUser(result.user));
      const next = new URLSearchParams(window.location.search).get("next");
      const destination =
        result.user.role === "ADMIN"
          ? "/admin"
          : result.user.role === "VENDEDOR"
            ? "/vendedor"
            : "/mi-cuenta";
      router.push(next && next.startsWith("/") ? next : destination);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.errors.email) form.setError("email", { message: error.errors.email });
        if (error.errors.password) form.setError("password", { message: error.errors.password });
        if (!error.errors.email && !error.errors.password) setFormError(error.message);
      } else {
        setFormError("No pudimos iniciar sesión. Intenta nuevamente.");
      }
    }
  }

  if (user) return <SignedInPanel user={user} />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-4xl font-extrabold leading-none tracking-[-0.05em]">
          Ingresar
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Revisa tus pedidos, tus pagos pendientes y tu lista de deseos.
        </p>
      </div>

      <Button
        render={<a href={googleOAuthUrl()} />}
        variant="noShadow"
        nativeButton={false}
        className="h-auto w-full justify-center gap-3 border border-border bg-background px-4 py-3.5 font-semibold hover:bg-secondary-background"
      >
        <span className="grid size-5 place-items-center border border-border bg-main text-[11px] font-extrabold">
          G
        </span>
        Continuar con Google
      </Button>

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="mono-label text-muted-foreground">o con email</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <Form {...form}>
        <form className="grid gap-2" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="tu@email.cl"
                    className="border border-border bg-secondary-background"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contraseña</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="current-password"
                    placeholder="4 a 10 caracteres"
                    className="border border-border bg-secondary-background"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Checkbox
                id="remember"
                checked={remember}
                onCheckedChange={(checked) => setRemember(Boolean(checked))}
              />
              <Label htmlFor="remember" className="text-sm font-medium">
                Recordarme
              </Label>
            </div>
            <button
              type="button"
              className="text-sm underline underline-offset-4 hover:text-main"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>

          <FormError message={formError} />

          <Button
            type="submit"
            variant="noShadow"
            disabled={form.formState.isSubmitting}
            className={cn(
              "h-auto w-full justify-center border border-border bg-main px-4 py-3.5 font-bold text-main-foreground shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
              form.formState.isSubmitting && "opacity-70",
            )}
          >
            {form.formState.isSubmitting ? "Ingresando…" : "Ingresar"}
          </Button>
        </form>
      </Form>

      <p className="text-sm text-muted-foreground">
        ¿No tienes cuenta?{" "}
        <Link
          href="/crear-cuenta"
          className="font-bold text-foreground underline underline-offset-4"
        >
          Créala aquí
        </Link>
      </p>
    </div>
  );
}
