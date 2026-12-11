import Link from "next/link";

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
    <main className="flex min-h-svh flex-col items-center bg-background px-4 py-10 sm:px-6">
      <div className={size === "wide" ? "w-full max-w-3xl" : "w-full max-w-md"}>
        <div className="mb-7 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            {topLeft}
            <span className="truncate text-[26px] font-extrabold leading-none tracking-[-0.05em]">
              {site.name.toUpperCase()}
            </span>
          </div>
          {storeButton ? (
            <Link
              href="/"
              className="shrink-0 border-2 border-border bg-background px-4 py-2 text-sm font-bold hover:bg-main"
            >
              Ir a la tienda →
            </Link>
          ) : null}
        </div>

        <div className="border-2 border-border bg-background p-6 shadow-[6px_6px_0_#111] sm:p-8">
          {children}
        </div>
      </div>
    </main>
  );
}
