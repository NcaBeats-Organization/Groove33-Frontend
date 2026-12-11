"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Control, type FieldPath } from "react-hook-form";

import { FieldLabel } from "@/components/dashboard/field-label";
import { ImageUploadField } from "@/components/dashboard/image-upload-field";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { adminApi, type BlogPayload } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import type { Blog, BlogSummary } from "@/lib/api/types";
import { blogFormSchema, type BlogFormValues } from "@/lib/validation/dashboard";

export function BlogDialog({
  open,
  onOpenChange,
  blog,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  blog?: BlogSummary | null;
  onSaved: () => void;
}) {
  const [formError, setFormError] = useState("");
  const [detail, setDetail] = useState<Blog | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const form = useForm<BlogFormValues>({
    resolver: zodResolver(blogFormSchema),
    mode: "onTouched",
    defaultValues: defaults(null),
  });

  useEffect(() => {
    if (!open) return;
    if (!blog) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDetail(null);
      form.reset(defaults(null));
      return;
    }
    setLoadingDetail(true);
    void adminApi
      .blog(blog.id)
      .then((data) => {
        setDetail(data);
        form.reset(defaults(data));
      })
      .catch(() => setFormError("No pudimos cargar el artículo."))
      .finally(() => setLoadingDetail(false));
  }, [open, blog, form]);

  async function onSubmit(values: BlogFormValues) {
    setFormError("");
    const payload: BlogPayload = {
      ...values,
      imageUrl: values.imageUrl,
    };
    try {
      if (detail) await adminApi.updateBlog(detail.id, payload);
      else await adminApi.createBlog(payload);
      onSaved();
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.errors)) {
          if (field in values) form.setError(field as keyof BlogFormValues, { message });
        }
        if (Object.keys(error.errors).length === 0) setFormError(error.message);
      } else {
        setFormError("No pudimos guardar el artículo.");
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="scrollbar max-h-[calc(100dvh-2rem)] max-w-3xl overflow-y-auto overscroll-contain">
        <p className="mono-label text-muted-foreground">{detail ? "Editar" : "Nuevo"} blog</p>
        <DialogTitle className="mt-1 text-2xl font-extrabold tracking-[-0.04em]">
          {detail ? detail.title : "Publicar artículo"}
        </DialogTitle>
        <DialogDescription className="mt-1 text-sm text-muted-foreground">
          Separa el contenido con una línea en blanco.
        </DialogDescription>

        {loadingDetail ? (
          <div className="mt-4 grid gap-3">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-40" />
          </div>
        ) : null}

        <Form {...form}>
          <form className="mt-5 grid gap-2" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <SimpleField control={form.control} name="title" label="Título" required />
            <FormField control={form.control} name="excerpt" render={({ field }) => (
              <FormItem>
                <FieldLabel label="Descripción" required />
                <FormControl>
                  <Textarea rows={3} placeholder="Resumen corto del artículo" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="imageUrl" render={({ field }) => (
              <FormItem>
                <ImageUploadField
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  scope="BLOG_COVER"
                  label="Imagen de portada"
                  previewClassName="aspect-[16/9] w-64"
                  required
                />
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="content" render={({ field }) => (
              <FormItem><FieldLabel label="Contenido" required /><FormControl><Textarea rows={10} {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormError message={formError} />
            <div className="flex flex-wrap gap-3">
              <Button type="submit" variant="noShadow" disabled={form.formState.isSubmitting} className="h-auto bg-main px-5 py-3 text-sm font-bold">
                {form.formState.isSubmitting ? "Guardando…" : "Guardar blog"}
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

function defaults(blog: Blog | null): BlogFormValues {
  return {
    title: blog?.title ?? "",
    excerpt: blog?.excerpt ?? "",
    coverColor: blog?.coverColor ?? "#FF4A1C",
    coverTextColor: blog?.coverTextColor ?? "#111111",
    imageUrl: blog?.imageUrl ?? "",
    content: blog?.content ?? "",
  };
}

function SimpleField({
  control,
  name,
  label,
  type = "text",
  required = false,
  optional = false,
}: {
  control: Control<BlogFormValues>;
  name: FieldPath<BlogFormValues>;
  label: string;
  type?: string;
  required?: boolean;
  optional?: boolean;
}) {
  return (
    <FormField control={control} name={name} render={({ field }) => (
      <FormItem>
        <FieldLabel label={label} required={required} optional={optional} />
        <FormControl>
          <Input
            type={type}
            {...field}
            value={field.value === undefined || field.value === null ? "" : String(field.value)}
            onChange={(event) =>
              field.onChange(
                type === "number"
                  ? event.target.value === ""
                    ? undefined
                    : event.target.valueAsNumber
                  : event.target.value,
              )
            }
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )} />
  );
}
