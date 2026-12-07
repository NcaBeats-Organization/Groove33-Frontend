"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Control, type FieldPath } from "react-hook-form";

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
      imageUrl: values.imageUrl || undefined,
      quote: values.quote || undefined,
      paragraphs: values.paragraphs
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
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
          Separa los párrafos con una línea en blanco.
        </DialogDescription>

        {loadingDetail ? <p className="mono-label mt-4 text-muted-foreground">Cargando…</p> : null}

        <Form {...form}>
          <form className="mt-5 grid gap-2" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <div className="grid gap-2 sm:grid-cols-2">
              <SimpleField control={form.control} name="title" label="Título" />
              <SimpleField control={form.control} name="slug" label="Slug" />
            </div>
            <FormField control={form.control} name="excerpt" render={({ field }) => (
              <FormItem><FormLabel>Extracto</FormLabel><FormControl><Textarea rows={2} {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="imageUrl" render={({ field }) => (
              <ImageUploadField
                value={field.value ?? ""}
                onChange={field.onChange}
                scope="BLOG_COVER"
                label="Imagen de portada"
                previewClassName="aspect-[16/9] w-40"
              />
            )} />
            <div className="grid gap-2 sm:grid-cols-2">
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem><FormLabel>Estado</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange} items={[
                    { value: "DRAFT", label: "Borrador" }, { value: "PUBLISHED", label: "Publicado" },
                    { value: "ARCHIVED", label: "Archivado" },
                  ]}>
                    <FormControl><SelectTrigger className="h-10 border border-border bg-secondary-background text-foreground"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>{["DRAFT", "PUBLISHED", "ARCHIVED"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )} />
              <SimpleField control={form.control} name="authorName" label="Autor" />
              <SimpleField control={form.control} name="readTime" label="Tiempo de lectura" type="number" />
              <SimpleField control={form.control} name="coverColor" label="Color portada" />
              <SimpleField control={form.control} name="coverTextColor" label="Color texto" />
            </div>
            <FormField control={form.control} name="quote" render={({ field }) => (
              <FormItem><FormLabel>Cita</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="paragraphs" render={({ field }) => (
              <FormItem><FormLabel>Párrafos</FormLabel><FormControl><Textarea rows={10} {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormError message={formError} />
            <div className="flex flex-wrap gap-3">
              <Button type="submit" variant="noShadow" disabled={form.formState.isSubmitting} className="h-auto border border-border bg-main px-5 py-3 text-sm font-bold">
                {form.formState.isSubmitting ? "Guardando…" : "Guardar blog"}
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

function defaults(blog: Blog | null): BlogFormValues {
  return {
    slug: blog?.slug ?? "",
    title: blog?.title ?? "",
    excerpt: blog?.excerpt ?? "",
    status: blog?.status ?? "DRAFT",
    authorName: blog?.author ?? "",
    readTime: blog?.readTime ?? 5,
    coverColor: blog?.coverColor ?? "#FF4A1C",
    coverTextColor: blog?.coverTextColor ?? "#111111",
    imageUrl: blog?.imageUrl ?? "",
    quote: blog?.quote ?? "",
    paragraphs: blog?.content?.join("\n\n") ?? "",
  };
}

function SimpleField({ control, name, label, type = "text" }: { control: Control<BlogFormValues>; name: FieldPath<BlogFormValues>; label: string; type?: string }) {
  return (
    <FormField control={control} name={name} render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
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
