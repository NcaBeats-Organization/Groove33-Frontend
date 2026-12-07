import { FormLabel } from "@/components/ui/form";

export function FieldLabel({
  label,
  required = false,
  optional = false,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
}) {
  return (
    <FormLabel>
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
