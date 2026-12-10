"use client";

import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, type Control } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { FieldLabel } from "@/components/dashboard/field-label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ProductFormValues } from "@/lib/validation/dashboard";

const SIDES = ["A", "B", "C", "D", "E", "F"];

export function TracklistField({
  control,
}: {
  control: Control<ProductFormValues>;
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "tracks",
  });

  return (
    <div className="grid gap-2 border-2 border-border bg-secondary-background p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="mono-label text-muted-foreground">Lista de temas</p>
        <Button
          type="button"
          variant="noShadow"
          onClick={() => append({ side: "A", title: "", duration: "" })}
          className="h-auto bg-main px-3 py-2 text-xs font-bold"
        >
          <Plus className="size-3.5" /> Agregar tema
        </Button>
      </div>

      {fields.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Sin temas. Agrega el primero.
        </p>
      ) : null}

      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid gap-2 border-t border-border pt-2 first:border-t-0 first:pt-0 sm:grid-cols-[80px_minmax(0,1fr)_110px_40px]"
        >
          <FormField
            control={control}
            name={`tracks.${index}.side`}
            render={({ field: sideField }) => (
              <FormItem className="min-h-0 gap-1">
                <FieldLabel className="sr-only" label="Lado" />
                <Select
                  value={sideField.value}
                  onValueChange={sideField.onChange}
                  items={SIDES.map((side) => ({ value: side, label: side }))}
                >
                  <FormControl>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {SIDES.map((side) => (
                      <SelectItem key={side} value={side}>
                        {side}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage className="min-h-0" />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`tracks.${index}.title`}
            render={({ field: titleField }) => (
              <FormItem className="min-h-0 gap-1">
                <FieldLabel className="sr-only" label="Título del tema" />
                <FormControl>
                  <Input
                    className="h-9"
                    placeholder="Título del tema"
                    {...titleField}
                  />
                </FormControl>
                <FormMessage className="min-h-0" />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`tracks.${index}.duration`}
            render={({ field: durationField }) => (
              <FormItem className="min-h-0 gap-1">
                <FieldLabel className="sr-only" label="Duración" />
                <FormControl>
                  <Input
                    className="h-9"
                    placeholder="3:45"
                    {...durationField}
                  />
                </FormControl>
                <FormMessage className="min-h-0" />
              </FormItem>
            )}
          />
          <Button
            type="button"
            variant="noShadow"
            onClick={() => remove(index)}
            className="h-9 bg-background px-2"
            aria-label="Quitar tema"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}
