import { ContactForm } from "@/components/forms/contact-form";
import { Container } from "@/components/layout/container";
import { site } from "@/lib/site";

export const metadata = {
  title: "Contacto",
  description:
    "Escríbenos por consultas sobre discos, pedidos o venta de colecciones.",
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
              <p className="mono-label text-muted-foreground">Atención online</p>
              <p className="mt-2 text-lg font-semibold">
                Compra online y recibe en todo Chile.
              </p>
              <p className="mono-label mt-3 text-muted-foreground">
                Respondemos en {site.responseTime}
              </p>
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

          </div>
        </aside>
      </div>
    </Container>
  );
}
