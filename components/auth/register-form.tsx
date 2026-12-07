"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  useForm,
  useWatch,
  type FieldErrors,
  type FieldPath,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { SignedInPanel } from "@/components/auth/signed-in-panel";
import { FieldLabel } from "@/components/dashboard/field-label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { authApi, googleOAuthUrl } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import type { Comuna, Region } from "@/lib/api/types";
import { mapUser, useSessionStore } from "@/lib/stores/session-store";
import { registerSchema, type RegisterValues } from "@/lib/validation/auth";
import { cn } from "@/lib/utils";

const STEP_ONE_FIELDS: FieldPath<RegisterValues>[] = [
  "firstName",
  "lastName",
  "run",
  "email",
  "password",
];

export function RegisterForm() {
  const router = useRouter();
  const user = useSessionStore((state) => state.user);
  const setUser = useSessionStore((state) => state.setUser);
  const [regions, setRegions] = useState<Region[]>([]);
  const [comunas, setComunas] = useState<Comuna[]>([]);
  const [formError, setFormError] = useState("");
  const [step, setStep] = useState<1 | 2>(1);

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      run: "",
      firstName: "",
      lastName: "",
      phone: "",
      birthDate: "",
      regionId: 0,
      comunaId: 0,
      address: "",
      newsletterOptIn: true,
      priceAlertsOptIn: false,
    },
  });

  const regionId = useWatch({ control: form.control, name: "regionId" });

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

  async function nextStep() {
    const valid = await form.trigger(STEP_ONE_FIELDS);
    if (valid) setStep(2);
  }

  function handleInvalid(errors: FieldErrors<RegisterValues>) {
    if (STEP_ONE_FIELDS.some((field) => errors[field])) {
      setStep(1);
    }
  }

  async function onSubmit(values: RegisterValues) {
    setFormError("");
    try {
      const result = await authApi.register({
        ...values,
        birthDate: values.birthDate || undefined,
        phone: values.phone || undefined,
      });
      setUser(mapUser(result.user));
      router.push("/mi-cuenta");
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.errors)) {
          if (field in values) {
            form.setError(field as keyof RegisterValues, { message });
          }
        }
        if (Object.keys(error.errors).length === 0) setFormError(error.message);
      } else {
        setFormError("No pudimos crear tu cuenta. Intenta nuevamente.");
      }
    }
  }

  if (user) return <SignedInPanel user={user} />;

  return (
    <div className="flex flex-col gap-2.5">
      <div>
        <h2 className="text-3xl font-extrabold leading-none tracking-[-0.05em]">
          Crear cuenta
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Guarda tus favoritos y sigue tus pedidos.
        </p>
      </div>

      {step === 1 ? (
        <>
          <Button
            render={<a href={googleOAuthUrl()} />}
            variant="noShadow"
            nativeButton={false}
            className="h-auto w-full justify-center gap-3 border border-border bg-background px-4 py-2 font-semibold hover:bg-secondary-background"
          >
            <span className="grid size-5 place-items-center border border-border bg-main text-[11px] font-extrabold">
              G
            </span>
            Registrarme con Google
          </Button>

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="mono-label text-muted-foreground">o con email</span>
            <span className="h-px flex-1 bg-border" />
          </div>
        </>
      ) : null}

      <Form {...form}>
        <form className="grid gap-1.5" onSubmit={form.handleSubmit(onSubmit, handleInvalid)} noValidate>
          {step === 1 ? (
            <>
              <div className="grid gap-1.5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem className="min-h-0 gap-1">
                      <FieldLabel label="Nombre" required />
                      <FormControl>
                        <Input className="h-9" autoComplete="given-name" placeholder="Tu nombre" {...field} />
                      </FormControl>
                      <FormMessage className="min-h-0" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem className="min-h-0 gap-1">
                      <FieldLabel label="Apellidos" required />
                      <FormControl>
                        <Input className="h-9" autoComplete="family-name" placeholder="Tus apellidos" {...field} />
                      </FormControl>
                      <FormMessage className="min-h-0" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="run"
                render={({ field }) => (
                  <FormItem className="min-h-0 gap-1">
                    <FieldLabel label="RUN" required />
                    <FormControl>
                      <Input className="h-9" placeholder="190110222" maxLength={9} {...field} />
                    </FormControl>
                    <FormMessage className="min-h-0" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="min-h-0 gap-1">
                    <FieldLabel label="Email" required />
                    <FormControl>
                      <Input className="h-9" type="email" autoComplete="email" placeholder="tu@email.cl" {...field} />
                    </FormControl>
                    <FormMessage className="min-h-0" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="min-h-0 gap-1">
                    <FieldLabel label="Contraseña" required />
                    <FormControl>
                      <Input
                        className="h-9"
                        type="password"
                        autoComplete="new-password"
                        placeholder="4 a 10 caracteres"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="min-h-0" />
                  </FormItem>
                )}
              />
            </>
          ) : (
            <>
              <div className="grid gap-1.5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem className="min-h-0 gap-1">
                      <FieldLabel label="Teléfono" optional />
                      <FormControl>
                        <Input className="h-9" type="tel" placeholder="+56 9 1234 5678" {...field} />
                      </FormControl>
                      <FormMessage className="min-h-0" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="birthDate"
                  render={({ field }) => (
                    <FormItem className="min-h-0 gap-1">
                      <FieldLabel label="Nacimiento" optional />
                      <FormControl>
                        <Input className="h-9" type="date" {...field} />
                      </FormControl>
                      <FormMessage className="min-h-0" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-1.5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="regionId"
                  render={({ field }) => (
                    <FormItem className="min-h-0 gap-1">
                      <FieldLabel label="Región" required />
                      <Select
                        key={`region-${field.value}-${regions.length}`}
                        items={regions.map((region) => ({
                          value: String(region.id),
                          label: region.name,
                        }))}
                        value={field.value ? String(field.value) : undefined}
                        onValueChange={(value) => {
                          field.onChange(Number(value));
                          form.setValue("comunaId", 0);
                          setComunas([]);
                        }}
                      >
                        <FormControl>
                          <SelectTrigger className="h-9 border border-border bg-secondary-background text-foreground">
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
                      <FormMessage className="min-h-0" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="comunaId"
                  render={({ field }) => (
                    <FormItem className="min-h-0 gap-1">
                      <FieldLabel label="Comuna" required />
                      <Select
                        key={`comuna-${field.value}-${comunas.length}`}
                        items={comunas.map((comuna) => ({
                          value: String(comuna.id),
                          label: comuna.name,
                        }))}
                        value={field.value ? String(field.value) : undefined}
                        onValueChange={(value) => field.onChange(Number(value))}
                        disabled={!regionId}
                      >
                        <FormControl>
                          <SelectTrigger className="h-9 border border-border bg-secondary-background text-foreground">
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
                      <FormMessage className="min-h-0" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem className="min-h-0 gap-1">
                    <FieldLabel label="Dirección" required />
                    <FormControl>
                      <Input className="h-9" autoComplete="street-address" placeholder="Calle, número, depto" {...field} />
                    </FormControl>
                    <FormMessage className="min-h-0" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="newsletterOptIn"
                render={({ field }) => (
                  <FormItem className="min-h-0 gap-1">
                    <div className="flex items-start gap-2.5">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                          className="mt-0.5"
                        />
                      </FormControl>
                      <FieldLabel
                        className="text-sm font-medium leading-snug"
                        label="Quiero recibir novedades del blog"
                        optional
                      />
                    </div>
                    <FormMessage className="min-h-0" />
                  </FormItem>
                )}
              />
            </>
          )}

          <FormError className="min-h-0" message={formError} />

          {step === 1 ? (
            <Button
              type="button"
              variant="noShadow"
              onClick={() => void nextStep()}
              className="h-auto w-full justify-center border border-border bg-main px-4 py-2.5 font-bold text-main-foreground shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
              Continuar
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button
                type="button"
                variant="noShadow"
                onClick={() => setStep(1)}
                className="h-auto border border-border bg-background px-4 py-2.5 font-bold"
              >
                Atrás
              </Button>
              <Button
                type="submit"
                variant="noShadow"
                disabled={form.formState.isSubmitting}
                className={cn(
                  "h-auto flex-1 justify-center border border-border bg-main px-4 py-2.5 font-bold text-main-foreground shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
                  form.formState.isSubmitting && "opacity-70",
                )}
              >
                {form.formState.isSubmitting ? "Creando cuenta…" : "Crear cuenta"}
              </Button>
            </div>
          )}
        </form>
      </Form>

      <p className="text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{" "}
        <Link
          href="/ingresar"
          className="font-bold text-foreground underline underline-offset-4"
        >
          Ingresa
        </Link>
      </p>
    </div>
  );
}
