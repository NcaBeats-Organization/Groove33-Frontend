import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export function DetailToolbar({
  backLabel,
  onBack,
}: {
  backLabel: string;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 border-2 border-border bg-background px-4 py-2.5 text-sm font-bold hover:bg-main"
      >
        <ArrowLeft className="size-4" />
        {backLabel}
      </button>
      <span className="mono-label border border-border bg-background px-3 py-2 text-muted-foreground">
        Solo lectura
      </span>
    </div>
  );
}

export function DetailPanel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
      <div>
        <p className="font-heading text-lg">{title}</p>
        {subtitle ? (
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function DetailMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
      <p className="mono-label text-muted-foreground">{label}</p>
      <p className="mt-2 font-heading text-3xl tabular-nums">{value}</p>
    </div>
  );
}

export function DetailField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className="mono-label text-muted-foreground">{label}</p>
      <p className="mt-1 break-words font-bold leading-tight">{value}</p>
    </div>
  );
}
