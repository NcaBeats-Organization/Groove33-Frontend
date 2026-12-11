"use client";

import { format, isValid, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function DatePicker({
  value,
  onChange,
  placeholder = "Selecciona una fecha",
  disabled = false,
  className,
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState<Date | null>(null);
  const parsed = value ? parseISO(value) : undefined;
  const selected = parsed && isValid(parsed) ? parsed : undefined;

  useEffect(() => {
    // La fecha límite se calcula en el cliente para no bloquear el prerender.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(new Date());
  }, []);

  function handleSelect(date: Date | undefined) {
    if (!date) return;
    onChange(format(date, "yyyy-MM-dd"));
    setOpen(false);
  }

  return (
    <div className={cn("flex gap-2", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          disabled={disabled}
          render={
            <Button
              id={id}
              type="button"
              variant="noShadow"
              disabled={disabled}
              aria-invalid={ariaInvalid}
              aria-describedby={ariaDescribedBy}
              className={cn(
                "h-10 w-full justify-start gap-2 border-2 border-border bg-secondary-background px-3 text-left font-base text-foreground hover:bg-secondary-background",
                !selected && "text-muted-foreground",
              )}
            />
          }
        >
          <CalendarIcon className="size-4 shrink-0" />
          <span className="truncate">
            {selected ? format(selected, "dd/MM/yyyy") : placeholder}
          </span>
        </PopoverTrigger>
        <PopoverContent className="w-auto border-0! p-0">
          <Calendar
            mode="single"
            selected={selected}
            onSelect={handleSelect}
            captionLayout="dropdown"
            startMonth={new Date(1900, 0)}
            endMonth={today ?? undefined}
            disabled={today ? { after: today } : undefined}
            locale={es}
            autoFocus
          />
        </PopoverContent>
      </Popover>
      {selected && !disabled ? (
        <Button
          type="button"
          variant="noShadow"
          onClick={() => onChange("")}
          className="h-10 shrink-0 bg-background px-3 font-bold"
          aria-label="Quitar fecha"
        >
          <X className="size-4" />
        </Button>
      ) : null}
    </div>
  );
}
