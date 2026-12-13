"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { GoogleLogo } from "@/components/auth/google-logo";
import { SignedInPanel } from "@/components/auth/signed-in-panel";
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
import { PasswordInput } from "@/components/ui/password-input";
import { authApi, googleOAuthUrl } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { mapUser, useSessionStore } from "@/lib/stores/session-store";
import { loginSchema, type LoginValues } from "@/lib/validation/auth";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const router = useRouter();
  const user = useSessionStore((state) => state.user);
  const setUser = useSessionStore((state) => state.setUser);
  const [formError, setFormError] = useState("");
  const [redirecting, setRedirecting] = useState(false);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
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
    setRedirecting(true);
    try {
      const result = await authApi.login(values);
      setUser(mapUser(result.user));
      const next = new URLSearchParams(window.location.search).get("next");
      const destination =
        result.user.role === "ADMIN"
          ? "/admin"
          : result.user.role === "VENDEDOR"
            ? "/vendedor"
            : next && next.startsWith("/")
              ? next
              : "/mi-cuenta";
      router.push(destination);
    } catch (error) {
      setRedirecting(false);
      if (error instanceof ApiError) {
        if (error.errors.email) form.setError("email", { message: error.errors.email });
        if (error.errors.password) form.setError("password", { message: error.errors.password });
        if (!error.errors.email && !error.errors.password) setFormError(error.message);
      } else {
        setFormError("No pudimos iniciar sesión. Intenta nuevamente.");
      }
    }
  }

  if (user && !redirecting) return <SignedInPanel user={user} />;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-3xl font-extrabold leading-none tracking-[-0.05em]">
          Ingresar
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Accede a tu cuenta para continuar.
        </p>
      </div>

      <a
        href={googleOAuthUrl()}
        className="flex h-10 w-full items-center justify-center gap-3 rounded-[4px] border border-[#dadce0] bg-white px-3 text-sm font-medium text-[#3c4043] transition-colors hover:bg-[#f8f9fa] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
      >
        <GoogleLogo className="size-5 shrink-0" />
        Continuar con Google
      </a>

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
                  <PasswordInput
                    autoComplete="current-password"
                    placeholder="4 a 10 caracteres"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormError className="min-h-0" message={formError} />

          <Button
            type="submit"
            variant="noShadow"
            disabled={redirecting || form.formState.isSubmitting}
            className={cn(
              "h-auto w-full justify-center bg-main px-4 py-3 font-bold text-main-foreground shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
              (redirecting || form.formState.isSubmitting) && "opacity-70",
            )}
          >
            {redirecting || form.formState.isSubmitting ? "Ingresando…" : "Ingresar"}
          </Button>
        </form>
      </Form>

      <p className="text-sm text-muted-foreground">
        ¿No tienes cuenta?{" "}
        <Link
          href="/crear-cuenta"
          className="font-bold text-foreground underline underline-offset-4 transition-colors hover:text-main"
        >
          Créala aquí
        </Link>
      </p>
    </div>
  );
}
