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
        "relative flex w-full overflow-x-hidden border-y-2 border-border bg-main py-4 text-main-foreground",
        className,
      )}
    >
      <div className="animate-marquee whitespace-nowrap motion-reduce:animate-none">
        {items.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="mx-5 text-2xl font-extrabold tracking-[-0.03em]"
          >
            {item}
          </span>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="absolute top-0 animate-marquee2 whitespace-nowrap motion-reduce:hidden"
      >
        {items.map((item, index) => (
          <span
            key={`${item}-duplicate-${index}`}
            className="mx-5 text-2xl font-extrabold tracking-[-0.03em]"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
