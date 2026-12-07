import { FormLabel } from "@/components/ui/form";
import { cn } from "@/lib/utils";

export function FieldLabel({
  label,
  required = false,
  optional = false,
  className,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  className?: string;
}) {
  return (
    <FormLabel className={cn(className)}>
      {label}
      {required ? (
        <span className="text-main" aria-hidden="true">
          {" "}*
        </span>
      ) : null}
      {optional ? (
        <span className="font-normal text-muted-foreground"> (opcional)</span>
      ) : null}
    </FormLabel>
  );
}
