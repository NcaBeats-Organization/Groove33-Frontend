import { cn } from "@/lib/utils";

export function Marquee({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative w-full overflow-x-hidden border-y-2 border-border bg-main py-4 text-main-foreground",
        className,
      )}
    >
      <div className="relative flex w-full overflow-hidden">
        <div className="animate-marquee whitespace-nowrap [animation-duration:40s] motion-reduce:animate-none">
          {items.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="mx-4 inline-flex items-center gap-4 text-2xl font-extrabold tracking-[-0.03em]"
            >
              {item}
              <span aria-hidden="true" className="text-main-foreground/50">
                ·
              </span>
            </span>
          ))}
        </div>

        <div
          aria-hidden="true"
          className="absolute top-0 animate-marquee2 whitespace-nowrap [animation-duration:40s] motion-reduce:hidden"
        >
          {items.map((item, index) => (
            <span
              key={`${item}-duplicate-${index}`}
              className="mx-4 inline-flex items-center gap-4 text-2xl font-extrabold tracking-[-0.03em]"
            >
              {item}
              <span aria-hidden="true" className="text-main-foreground/50">
                ·
              </span>
            </span>
          ))}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-[999] w-12 bg-gradient-to-r from-main via-main/80 to-transparent md:w-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-[999] w-12 bg-gradient-to-l from-main via-main/80 to-transparent md:w-24"
        />
      </div>
    </div>
  );
}
