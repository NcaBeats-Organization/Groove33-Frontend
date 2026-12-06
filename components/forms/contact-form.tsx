"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api/client";
import { formsApi } from "@/lib/api/forms";
import { site } from "@/lib/site";
import {
  contactSchema,
  OTHER_SUBJECT,
  type ContactValues,
} from "@/lib/validation/contact";

const subjects = [
  "Consulta sobre un disco",
  "Estado de mi pedido",
  "Venta de colección",
  OTHER_SUBJECT,
];

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");

  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: subjects[0],
      customSubject: "",
      message: "",
    },
  });
  const subject = useWatch({ control: form.control, name: "subject" });

  async function onSubmit(values: ContactValues) {
    setFormError("");
    try {
      await formsApi.contact({
        name: values.name,
        email: values.email,
        subject:
          values.subject === OTHER_SUBJECT
            ? values.customSubject?.trim() ?? ""
            : values.subject,
        message: values.message,
      });
      setSubmitted(true);
      form.reset();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.errors)) {
          const target =
            field === "subject" && values.subject === OTHER_SUBJECT
              ? "customSubject"
              : field;
          if (target in values) {
            form.setError(target as keyof ContactValues, { message });
          }
        }
        if (Object.keys(error.errors).length === 0) setFormError(error.message);
      } else {
        setFormError("No pudimos enviar tu mensaje. Intenta nuevamente.");
      }
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col gap-4 border border-border bg-main p-6">
        <p className="mono-label">Mensaje enviado</p>
        <h2 className="text-3xl font-extrabold leading-none tracking-[-0.04em]">
          Gracias por escribir.
        </h2>
        <p className="max-w-md leading-relaxed">
          Te responderemos a {site.email} a la brevedad.
        </p>
        <Button
          type="button"
          variant="noShadow"
          className="h-auto w-fit border border-border bg-background px-5 py-3 font-bold"
          onClick={() => setSubmitted(false)}
        >
          Enviar otro mensaje
        </Button>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form className="grid gap-2" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre</FormLabel>
                <FormControl>
                  <Input autoComplete="name" placeholder="Tu nombre" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" placeholder="tu@email.cl" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="subject"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Asunto</FormLabel>
              <Select
                items={subjects.map((subject) => ({ value: subject, label: subject }))}
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  if (value !== OTHER_SUBJECT) {
                    form.setValue("customSubject", "");
                  }
                }}
              >
                <FormControl>
                  <SelectTrigger className="h-10 border border-border bg-secondary-background text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject} value={subject}>
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {subject === OTHER_SUBJECT ? (
          <FormField
            control={form.control}
            name="customSubject"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Asunto personalizado</FormLabel>
                <FormControl>
                  <Input
                    autoFocus
                    placeholder="Escribe tu asunto aquí"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mensaje</FormLabel>
              <FormControl>
                <Textarea rows={7} placeholder="Cuéntanos qué disco buscas o qué necesitas." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormError message={formError} />

        <Button
          type="submit"
          variant="noShadow"
          disabled={form.formState.isSubmitting}
          className="h-auto w-fit border border-border bg-main px-6 py-3.5 text-base font-bold text-main-foreground shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-70"
        >
          {form.formState.isSubmitting ? "Enviando…" : "Enviar mensaje"}
        </Button>
      </form>
    </Form>
  );
}
