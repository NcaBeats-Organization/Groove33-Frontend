import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/lib/api/types";
import { TRACKING_STEPS, trackingStepIndex } from "@/lib/orders/status";

export function OrderProgress({ status }: { status: OrderStatus }) {
  const activeIndex = trackingStepIndex(status);

  return (
    <section
      aria-label="Progreso del pedido"
      className="grid border-b border-border sm:grid-cols-5"
    >
      {TRACKING_STEPS.map((step, index) => {
        const completed = index < activeIndex;
        const current = index === activeIndex;
        return (
          <div
            key={step.status}
            aria-current={current ? "step" : undefined}
            className={cn(
              "flex flex-col gap-5 border-b border-border p-5 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0",
              completed && "bg-foreground text-background",
              current && "bg-main text-main-foreground",
              !completed && !current && "bg-background text-muted-foreground",
            )}
          >
            <span className="mono-label">
              {String(index + 1).padStart(2, "0")}{" "}
              {completed ? "✓" : current ? "●" : "○"}
            </span>
            <div>
              <strong className="text-[1.35rem] font-extrabold tracking-[-0.03em]">
                {step.label}
              </strong>
              <p className="mono-label mt-1.5 opacity-80">{step.description}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
