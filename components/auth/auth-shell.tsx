import Link from "next/link";

import { site } from "@/lib/site";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: React.ReactNode;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh lg:h-svh lg:overflow-hidden lg:grid-cols-[1fr_1fr]">
      <div className="flex flex-col justify-between gap-6 border-b border-border bg-main p-6 md:p-8 lg:border-b-0 lg:border-r">
        <Link
          href="/"
          className="w-fit text-[28px] font-extrabold leading-none tracking-[-0.05em]"
        >
          {site.name.toUpperCase()}
        </Link>

        <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-8">
          <div className="relative flex aspect-square w-full max-w-[240px] items-center justify-center rounded-full border border-border bg-[#e4ddcc] shadow-[6px_6px_0_#111]">
            <div
              className="flex aspect-square w-[86%] items-center justify-center rounded-full"
              style={{
                background:
                  "repeating-radial-gradient(circle, #111 0, #111 2px, #242424 3px, #111 4px)",
              }}
            >
              <div className="flex aspect-square w-[34%] items-center justify-center rounded-full border border-border bg-main">
                <span className="mono-label text-[10px]">G33</span>
              </div>
              <span className="absolute aspect-square w-[4%] rounded-full bg-[#efeae0]" />
            </div>
          </div>
          <div className="text-center">
            <h1 className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[0.92] tracking-[-0.05em]">
              {title}
            </h1>
            <p className="mx-auto mt-3 max-w-sm leading-relaxed">{subtitle}</p>
          </div>
        </div>

        <p className="mono-label text-center lg:text-left">
          Groove33 · Tienda online
        </p>
      </div>

      <div className="flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-[420px]">{children}</div>
      </div>
    </div>
  );
}
