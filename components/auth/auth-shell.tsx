import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { site } from "@/lib/site";

export function AuthShell({
  children,
  topLeft,
  storeButton = true,
  size = "default",
}: {
  children: React.ReactNode;
  topLeft?: React.ReactNode;
  storeButton?: boolean;
  size?: "default" | "wide";
}) {
  return (
    <main className="relative grid min-h-svh place-items-center bg-background px-4 py-16 sm:px-6">
      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          {topLeft ??
            (storeButton ? (
              <Link
                href="/"
                className="inline-flex shrink-0 items-center gap-2 border-2 border-border bg-background px-4 py-2 text-sm font-bold hover:bg-main"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Ir a la tienda
              </Link>
            ) : null)}
        </div>
        <span className="shrink-0 text-[26px] font-extrabold leading-none tracking-[-0.05em]">
          {site.name.toUpperCase()}
        </span>
      </div>

      <div className={size === "wide" ? "w-full max-w-3xl" : "w-full max-w-md"}>
        <div className="border-2 border-border bg-background p-6 shadow-[6px_6px_0_#111] sm:p-8">
          {children}
        </div>
      </div>
    </main>
  );
}
