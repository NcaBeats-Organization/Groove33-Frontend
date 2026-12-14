import type { SessionUser } from "@/lib/types";

export function AccountSecurityPanel({
  user,
  busy,
  onSignOut,
  onDelete,
}: {
  user: SessionUser;
  busy: boolean;
  onSignOut: () => void;
  onDelete: () => void;
}) {
  return (
    <>
      <section
        id="cuenta"
        className="border-b border-border px-6 py-8 md:px-8"
      >
        <h2 className="text-[1.75rem] font-extrabold tracking-[-0.04em]">
          Cuenta y preferencias
        </h2>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border border-border bg-[#fff] p-4">
          <div>
            <strong>
              {user.provider === "google"
                ? "Conectada con Google"
                : "Cuenta con email"}
            </strong>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            disabled={busy}
            className="border border-border bg-main px-4 py-2.5 text-sm font-bold text-main-foreground hover:opacity-90 disabled:opacity-60"
          >
            Cerrar sesión
          </button>
        </div>
      </section>

      <section className="px-6 py-8 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border border-border p-5">
          <div className="max-w-[520px] leading-relaxed">
            <strong>Eliminar cuenta</strong>
            <p className="text-muted-foreground">
              Se borrarán tus datos personales. Esta acción no se puede
              deshacer.
            </p>
          </div>
          <button
            type="button"
            onClick={onDelete}
            disabled={busy}
            className="border border-border px-5 py-3 text-sm font-bold hover:bg-main disabled:opacity-60"
          >
            Eliminar mi cuenta
          </button>
        </div>
      </section>
    </>
  );
}
