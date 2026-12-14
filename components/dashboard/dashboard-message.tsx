import type { ReactNode } from "react";

export function DashboardMessage({
  title,
  action,
}: {
  title: string;
  action: ReactNode;
}) {
  return (
    <div className="grid min-h-svh place-items-center bg-background px-6 text-center">
      <div>
        <p className="mono-label text-muted-foreground">Dashboard</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.05em]">
          {title}
        </h1>
        <div className="mt-6 flex justify-center">{action}</div>
      </div>
    </div>
  );
}
