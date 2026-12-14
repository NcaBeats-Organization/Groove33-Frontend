import { UserAvatar } from "@/components/auth/user-avatar";
import type { SessionUser } from "@/lib/types";

export function AccountOverview({
  user,
  ordersCount,
  pendingPayments,
}: {
  user: SessionUser;
  ordersCount: number;
  pendingPayments: number;
}) {
  const firstName = user.firstName || user.name.split(/\s+/)[0];

  return (
    <>
      <section
        id="resumen"
        className="flex flex-wrap items-center gap-6 border-b border-border px-6 py-10 md:px-8"
      >
        <UserAvatar
          user={user}
          size={96}
          className="shadow-[4px_4px_0_#FF4A1C]"
        />
        <div className="flex w-full min-w-0 flex-col gap-1.5 sm:w-auto">
          <span className="mono-label text-muted-foreground">Mi cuenta</span>
          <h1 className="text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
            Hola, {firstName}.
          </h1>
          <span className="break-words text-muted-foreground">
            {user.email} · Cliente desde{" "}
            {user.createdAt
              ? new Date(user.createdAt).getFullYear()
              : 2026}
          </span>
        </div>
      </section>

      <section className="grid grid-cols-1 border-b border-border sm:grid-cols-2">
        <Stat label="Pedidos" value={ordersCount} />
        <Stat label="Pagos pendientes" value={pendingPayments} />
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1.5 border-b border-border px-6 py-6 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0 md:px-8">
      <span className="mono-label text-muted-foreground">{label}</span>
      <strong className="text-5xl leading-none tracking-[-0.05em]">
        {value}
      </strong>
    </div>
  );
}
