"use client";

import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  max: number;
  min?: number;
  className?: string;
  size?: "sm" | "default";
}

export function QuantityStepper({
  value,
  onChange,
  max,
  min = 1,
  className,
  size = "default",
}: QuantityStepperProps) {
  const buttonSize = size === "sm" ? "size-8" : "size-10";

  return (
    <div
      className={cn(
        "inline-flex items-stretch border border-border bg-secondary-background",
        className,
      )}
    >
      <Button
        type="button"
        variant="noShadow"
        size="icon"
        aria-label="Quitar una unidad"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={cn(
          buttonSize,
          "rounded-none border-0 border-r border-border bg-transparent text-foreground hover:bg-[#e8e2d6] disabled:opacity-40",
        )}
      >
        <Minus />
      </Button>
      <span
        className={cn(
          "mono-label flex min-w-9 items-center justify-center px-2 text-sm",
          size === "sm" && "min-w-7",
        )}
        aria-live="polite"
      >
        {value}
      </span>
      <Button
        type="button"
        variant="noShadow"
        size="icon"
        aria-label="Añadir una unidad"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={cn(
          buttonSize,
          "rounded-none border-0 border-l border-border bg-transparent text-foreground hover:bg-[#e8e2d6] disabled:opacity-40",
        )}
      >
        <Plus />
      </Button>
    </div>
  );
}
