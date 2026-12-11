import Link from "next/link";

export const metadata = {
  title: "Página no encontrada",
};

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-background p-6">
      <div className="flex max-w-lg flex-col items-center gap-5 border border-border bg-secondary-background p-8 text-center">
        <p className="mono-label text-muted-foreground">Error 404</p>
        <h1 className="text-5xl font-extrabold leading-none tracking-[-0.06em]">
          Este surco no existe.
        </h1>
        <p className="leading-relaxed text-muted-foreground">
          La página que buscas no está en la bodega. Puede haber cambiado de
          lugar o haberse agotado.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="border border-border bg-main px-5 py-3 text-sm font-bold"
          >
            Volver al inicio
          </Link>
          <Link
            href="/catalogo"
            className="border border-border bg-background px-5 py-3 text-sm font-bold"
          >
            Ir al catálogo
          </Link>
        </div>
      </div>
    </main>
  );
}
