"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UploadScope } from "@/lib/api/uploads";
import { uploadImage } from "@/lib/upload-image";
import { cn } from "@/lib/utils";

export function ImageUploadField({
  value,
  onChange,
  scope,
  label = "Imagen",
  previewClassName = "size-24",
}: {
  value?: string;
  onChange: (value: string) => void;
  scope: UploadScope;
  label?: string;
  previewClassName?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const url = await uploadImage(file, scope);
      onChange(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No pudimos subir la imagen.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      <div className="flex flex-wrap items-start gap-3">
        <div
          className={cn(
            "shrink-0 border border-border bg-secondary-background bg-cover bg-center",
            previewClassName,
          )}
          style={value ? { backgroundImage: `url("${value}")` } : undefined}
        />
        <div className="grid min-w-[200px] flex-1 gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(event) => void handleFile(event.target.files?.[0])}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="noShadow"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="h-10 border border-border bg-main px-4 font-bold text-main-foreground"
            >
              {uploading ? "Subiendo…" : value ? "Cambiar imagen" : "Subir imagen"}
            </Button>
            {value ? (
              <Button
                type="button"
                variant="noShadow"
                disabled={uploading}
                onClick={() => onChange("")}
                className="h-10 border border-border bg-background px-4 font-bold"
              >
                Quitar
              </Button>
            ) : null}
          </div>
          <Input
            value={value ?? ""}
            onChange={(event) => onChange(event.target.value)}
            placeholder="O pega una URL de imagen"
            className="h-10"
          />
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WebP o AVIF · máximo 10 MB
          </p>
          {error ? <p className="text-xs font-semibold text-main">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
