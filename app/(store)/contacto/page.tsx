import Link from "next/link";

import { ContactForm } from "@/components/forms/contact-form";
import { Container } from "@/components/layout/container";
import { site } from "@/lib/site";

export const metadata = {
  title: "Contacto",
  description:
    "Escríbenos por consultas sobre discos, pedidos o venta de colecciones. Groove33, Santiago.",
};

export default function ContactPage() {
  return (
    <Container>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8">
        <div>
          <p className="mono-label text-muted-foreground">Hablemos</p>
          <h1 className="display-title mt-3">Contacto</h1>
        </div>
        <p className="mono-label pb-2 text-muted-foreground">
          Respondemos en {site.responseTime}
        </p>
      </header>

      <div className="grid lg:grid-cols-[1fr_380px]">
        <section className="border-b border-border p-6 md:p-8 lg:border-b-0 lg:border-r">
          <ContactForm />
        </section>

        <aside className="p-6 md:p-8">
          <div className="flex flex-col gap-6">
            <div>
              <p className="mono-label text-muted-foreground">Tienda</p>
              <p className="mt-2 text-lg font-semibold">{site.addressFull}</p>
              <Link
                href={site.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mono-label mt-2 inline-block border-b border-foreground pb-0.5 font-bold hover:text-main"
              >
                Ver en el mapa →
              </Link>
            </div>

            <div className="border-t border-border pt-6">
              <p className="mono-label text-muted-foreground">Horario</p>
              <p className="mt-2 text-lg font-semibold">{site.schedule}</p>
            </div>

            <div className="border-t border-border pt-6">
              <p className="mono-label text-muted-foreground">Email</p>
              <a
                href={`mailto:${site.email}`}
                className="mt-2 block text-lg font-semibold hover:text-main"
              >
                {site.email}
              </a>
            </div>

            <div className="border-t border-border pt-6">
              <p className="mono-label text-muted-foreground">Instagram</p>
              <a
                href={site.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block text-lg font-semibold hover:text-main"
              >
                {site.instagram}
              </a>
            </div>

            <div className="border border-border bg-secondary-background p-4">
              <p className="mono-label text-muted-foreground">Nota</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Este formulario es visual: no envía correos reales porque el
                proyecto todavía no tiene backend.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </Container>
  );
}
