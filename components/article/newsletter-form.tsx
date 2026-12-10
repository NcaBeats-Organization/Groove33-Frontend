"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormError,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/client";
import { formsApi } from "@/lib/api/forms";
import { newsletterSchema } from "@/lib/validation/contact";
import type { z } from "zod";

type NewsletterValues = z.infer<typeof newsletterSchema>;

export function NewsletterForm() {
  const [submitted, setSubmitted] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [formError, setFormError] = useState("");
  const form = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
    mode: "onTouched",
    defaultValues: { email: "" },
  });

  async function onSubmit(values: NewsletterValues) {
    setFormError("");
    try {
      const result = await formsApi.newsletter(values.email);
      setEmailSent(result?.emailSent ?? false);
      setSubmitted(true);
      form.reset();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.errors.email) form.setError("email", { message: error.errors.email });
        else setFormError(error.message);
      } else {
        setFormError("No pudimos suscribirte. Intenta nuevamente.");
      }
    }
  }

  return (
    <div className="border border-border bg-main p-6 md:p-8">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] md:items-center md:gap-10">
        <div>
          <p className="mono-label">Newsletter</p>
          <h2 className="mt-2 text-4xl font-extrabold leading-none tracking-[-0.05em]">
            Recibe las últimas novedades
          </h2>
          <p className="mt-2 text-sm text-foreground/75">
            Nuevos ingresos y artículos, sin spam.
          </p>
        </div>

        <div className="flex min-h-[114px] w-full items-center sm:min-h-[66px] md:mt-9 md:items-start md:justify-self-end">
          {submitted ? (
            <div className="w-full border border-border bg-background p-4">
              <p className="text-sm font-bold">
                {emailSent
                  ? "Listo. Revisa tu correo."
                  : "Listo. Te sumamos a la lista."}
              </p>
            </div>
          ) : (
            <Form {...form}>
              <form
                className="w-full max-w-md"
                onSubmit={form.handleSubmit(onSubmit)}
                noValidate
              >
                <div className="flex flex-col gap-2 sm:flex-row">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <label htmlFor="newsletter-email" className="sr-only">
                          Email
                        </label>
                        <FormControl>
                          <Input
                            type="email"
                            autoComplete="email"
                            placeholder="tu@email.cl"
                            className="bg-background"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-foreground" />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    variant="noShadow"
                    disabled={form.formState.isSubmitting}
                    className="h-10 shrink-0 border border-border bg-foreground px-5 font-bold text-background hover:bg-[#2a2a2a] disabled:opacity-70"
                  >
                    {form.formState.isSubmitting ? "Enviando…" : "Suscribirme"}
                  </Button>
                </div>
                {formError ? <FormError message={formError} /> : null}
              </form>
            </Form>
          )}
        </div>
      </div>
    </div>
  );
}
