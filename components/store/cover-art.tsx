import Image from "next/image";

import { conditionLabel } from "@/lib/product-condition";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

type CoverVariant = "front" | "back" | "vinyl" | "inside";

interface CoverArtProps {
  product: Product;
  variant?: CoverVariant;
  className?: string;
  shadow?: boolean;
  compact?: boolean;
  priority?: boolean;
}

export function CoverArt({
  product,
  variant = "front",
  className,
  shadow = false,
  compact = false,
  priority = false,
}: CoverArtProps) {
  const base = cn(
    "relative aspect-square w-full overflow-hidden border border-border",
    shadow && "shadow-[6px_6px_0_#111]",
    className,
  );

  if (variant === "vinyl") {
    return (
      <div
        className={cn(base, "flex items-center justify-center bg-[#e4ddcc]")}
        aria-label={`Vinilo de ${product.title}`}
      >
        <div
          className="relative flex aspect-square w-[86%] items-center justify-center rounded-full"
          style={{
            background:
              "repeating-radial-gradient(circle, #111 0, #111 2px, #242424 3px, #111 4px)",
          }}
        >
          <div
            className="flex aspect-square w-[34%] items-center justify-center rounded-full border border-border"
            style={{
              background: product.coverColor,
              color: product.coverTextColor,
            }}
          >
            <span className="mono-label text-[10px]">{product.id}</span>
          </div>
          <span className="absolute aspect-square w-[4%] rounded-full bg-[#efeae0]" />
        </div>
      </div>
    );
  }

  if (variant === "back") {
    return (
      <div
        className={cn(base, "flex flex-col justify-between bg-[#e4ddcc] p-5")}
        aria-label={`Contraportada de ${product.title}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="mono-label">{product.artist}</p>
            <p className={cn("font-heading leading-none", compact ? "text-lg" : "text-2xl")}>
              {product.title}
            </p>
          </div>
          <span className="mono-label">{product.year}</span>
        </div>
        <ol className="grid gap-1">
          {(product.tracklist ?? []).slice(0, 6).map((track, index) => (
            <li
              key={`${track.side}-${track.title}-${index}`}
              className="flex items-baseline justify-between gap-2 border-b border-dotted border-black/30 pb-0.5 text-[10px]"
            >
              <span>
                {track.side}
                {index + 1} · {track.title}
              </span>
              <span className="font-mono">{track.duration}</span>
            </li>
          ))}
        </ol>
        <div className="flex items-center justify-between">
          <span className="mono-label">{product.label}</span>
          <span className="mono-label">{product.format}</span>
        </div>
      </div>
    );
  }

  if (variant === "inside") {
    return (
      <div className={cn(base, "grid grid-cols-2")} aria-label={`Interior de ${product.title}`}>
        <div
          className="flex flex-col justify-between border-r border-border p-5"
          style={{ background: product.coverColor, color: product.coverTextColor }}
        >
          <span className="mono-label">{product.id}</span>
          <p className={cn("font-heading leading-[0.9]", compact ? "text-xl" : "text-3xl")}>
            {product.artist}
          </p>
        </div>
        <div className="flex flex-col justify-between bg-[#111111] p-5 text-[#efeae0]">
          <span className="mono-label">Lado B</span>
          <div className="grid gap-1">
            {(product.tracklist ?? []).slice(3, 6).map((track, index) => (
              <span key={`${track.title}-${index}`} className="text-[10px] leading-tight">
                B{index + 1} · {track.title}
              </span>
            ))}
          </div>
          <span className="mono-label">{product.rpm}</span>
        </div>
      </div>
    );
  }

  if (product.imageUrl) {
    return (
      <div
        className={cn(base, "bg-secondary-background")}
        aria-label={`Portada de ${product.title}`}
      >
        <Image
          src={product.imageUrl}
          alt={`Portada de ${product.title} de ${product.artist}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        base,
        "flex flex-col justify-between",
        compact ? "p-2.5" : "p-5",
      )}
      style={{ background: product.coverColor, color: product.coverTextColor }}
      aria-label={`Portada de ${product.title}`}
    >
      <div className="flex items-start justify-between gap-1">
        <span className="mono-label truncate">{product.id}</span>
        <span className="mono-label">{product.year}</span>
      </div>

      <div className={cn("flex flex-1 items-center", compact ? "py-1" : "py-4")}>
        <p
          className={cn(
            "font-heading leading-[0.9] tracking-[-0.04em]",
            compact
              ? "line-clamp-3 text-[0.8rem]"
              : "text-[clamp(1.65rem,3.2vw,3.25rem)]",
          )}
        >
          {product.title}
        </p>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p
            className={cn(
              "truncate font-heading leading-none tracking-[-0.03em]",
              compact ? "text-[0.7rem]" : "text-lg",
            )}
          >
            {product.artist}
          </p>
          <p className="mono-label mt-1 truncate opacity-80">
            {compact ? product.genre : `${product.genre} · ${product.format}`}
          </p>
        </div>
        <span
          className="mono-label shrink-0 opacity-70"
          title={`${product.condition} — ${conditionLabel(product.condition)}`}
          aria-label={`Estado ${product.condition}: ${conditionLabel(product.condition)}`}
        >
          {product.condition}
        </span>
      </div>
    </div>
  );
}
