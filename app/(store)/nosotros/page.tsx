import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { Marquee } from "@/components/ui/marquee";
import { site } from "@/lib/site";

export const metadata = {
  title: "Nosotros",
  description:
    "Groove33 es una tienda online de discos hecha de surcos: selección, estado real y despacho a todo Chile.",
};

const principles = [
  {
    number: "01",
    title: "Cada copia, descrita",
    text: "Estado real en fotos y texto. Si hay una marca, la mostramos. Sin sorpresas cuando el disco llega a tu tocadiscos.",
  },
  {
    number: "02",
    title: "Música antes que stock",
    text: "Elegimos discos que valen la pena escuchar completos, no solo los que se venden solos. La selección es parte del trabajo.",
  },
  {
    number: "03",
    title: "Online y directo",
    text: "Compramos, revisamos y despachamos desde nuestra bodega a todo Chile.",
  },
];

export default function AboutPage() {
  return (
    <Container>
      <section className="grid border-b border-border lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col justify-between gap-8 border-b border-border p-6 md:p-10 lg:border-b-0 lg:border-r lg:p-14">
          <p className="mono-label text-muted-foreground">Sobre Groove33</p>
          <h1 className="display-title">
            Una tienda
            <br />
            hecha de{" "}
            <span className="bg-main px-3 text-main-foreground">surcos.</span>
          </h1>
          <div className="grid max-w-xl gap-5 text-base leading-relaxed text-muted-foreground">
            <p>
              Groove33 nació con una idea simple: que comprar un disco usado no
              debería ser una lotería. Revisamos cada copia,
              describimos su estado y la guardamos hasta que alguien la elige.
            </p>
            <p>
              Nos interesan los discos que se escuchan dos veces: los que tienen
              una historia en la portada, una marca en el vinilo o una etiqueta
              escrita a mano. Lo nuevo y lo usado conviven en la misma bodega.
            </p>
          </div>
          <div className="mono-label flex flex-wrap gap-x-8 gap-y-2 border-t border-border pt-6 text-muted-foreground">
            <span>Tienda online · Despacho a todo Chile</span>
            <span>{site.email}</span>
          </div>
        </div>

        <div className="relative flex flex-col justify-between gap-10 overflow-hidden bg-foreground p-6 text-background md:p-10 lg:p-14">
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full border-2 border-background/20"
              style={{
                background:
                  "repeating-radial-gradient(circle, transparent 0, transparent 7px, rgba(239,234,224,0.14) 8px, transparent 9px)",
              }}
            />
            <p className="relative z-10 text-[clamp(2rem,4vw,3.5rem)] font-extrabold leading-[0.92] tracking-[-0.05em]">
              Cada disco merece una segunda escucha.
            </p>
          </div>
          <div className="flex items-end justify-between gap-4">
            <strong className="text-[clamp(2.5rem,5vw,4rem)] font-extrabold leading-none tracking-[-0.06em]">
              33⅓
            </strong>
            <span className="mono-label text-right">
              Groove33
              <br />
              Bodega
            </span>
          </div>
        </div>
      </section>

      <Marquee
        items={[
          "Discos nuevos",
          "Discos usados",
          "Cada copia revisada",
          "Estado real",
          "Selección",
          "Despacho a todo Chile",
          "33⅓ RPM",
          "Groove33",
        ]}
      />

      <section className="grid border-b border-border md:grid-cols-3">
        {principles.map((principle) => (
          <article
            key={principle.number}
            className="flex flex-col gap-4 border-b border-border p-6 last:border-b-0 md:border-b-0 md:border-r md:p-8 md:last:border-r-0"
          >
            <span className="mono-label text-muted-foreground">
              {principle.number}
            </span>
            <h2 className="text-3xl font-extrabold leading-[0.95] tracking-[-0.04em]">
              {principle.title}
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              {principle.text}
            </p>
          </article>
        ))}
      </section>

      <section className="border-t border-border px-6 py-12 md:px-8">
        <div className="max-w-xl">
          <p className="mono-label text-muted-foreground">Hablemos</p>
          <h2 className="display-section mt-2">¿Tienes una consulta?</h2>
          <p className="mt-2 text-muted-foreground">
            Escríbenos y te respondemos a la brevedad.
          </p>
          <Link
            href="/contacto"
            className="mt-6 inline-flex items-center gap-2 border border-border px-5 py-3 text-sm font-bold hover:bg-main"
          >
            Ir a contacto
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </Container>
  );
}
