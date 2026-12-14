import Link from "next/link";

import { Container } from "@/components/layout/container";

export function SignedOutScreen() {
  return (
    <Container>
      <div className="grid min-h-[60vh] place-items-center px-6 py-20 text-center">
        <div className="max-w-xl">
          <p className="mono-label text-muted-foreground">Mi cuenta</p>
          <h1 className="display-title mt-3">Ingresa para ver tu perfil.</h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Inicia sesión con Google o con tu email para revisar tus pedidos,
            pagos pendientes y datos personales.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/ingresar"
              className="border border-border bg-main px-5 py-3 text-sm font-bold"
            >
              Ingresar
            </Link>
            <Link
              href="/crear-cuenta"
              className="border border-border bg-background px-5 py-3 text-sm font-bold"
            >
              Crear cuenta
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
}
