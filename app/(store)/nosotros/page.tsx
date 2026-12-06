import Link from "next/link";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Nosotros",
  description:
    "Groove33 es una tienda de discos hecha de surcos: curaduría, estado real y una puerta abierta para escuchar.",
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
    text: "Elegimos discos que valen la pena escuchar completos, no solo los que se venden solos. La curaduría es parte del trabajo.",
  },
  {
    number: "03",
    title: "Tienda y calle",
    text: `Compra online o ven a escuchar a ${site.address}. La puerta está abierta de martes a sábado.`,
  },
];

export default function AboutPage() {
  return (
    <Container>
      <section className="grid border-b border-border lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col gap-8 border-b border-border p-6 md:p-10 lg:border-b-0 lg:border-r lg:p-14">
          <p className="mono-label text-muted-foreground">Sobre Groove33</p>
          <h1 className="display-title">
            Una tienda
            <br />
            hecha de{" "}
            <span className="bg-main px-3 text-main-foreground">surcos.</span>
          </h1>
          <div className="grid max-w-xl gap-5 text-base leading-relaxed text-muted-foreground">
            <p>
              Groove33 nació en Santiago con una idea simple: que comprar un
              disco usado no debería ser una lotería. Revisamos cada copia,
              describimos su estado y la guardamos hasta que alguien la elige.
            </p>
            <p>
              Nos interesan los discos que se escuchan dos veces: los que tienen
              una historia en la portada, una marca en el vinilo o una etiqueta
              escrita a mano. Lo nuevo y lo usado conviven en la misma bodega.
            </p>
          </div>
          <div className="mono-label flex flex-wrap gap-x-8 gap-y-2 border-t border-border pt-6 text-muted-foreground">
            <span>{site.city}, {site.country}</span>
            <span>{site.schedule}</span>
            <span>{site.email}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px bg-border">
          <div className="flex aspect-[4/5] flex-col justify-between bg-main p-5">
            <span className="mono-label">FOTO TIENDA</span>
            <div className="flex items-end justify-between gap-2">
              <strong className="text-[clamp(2rem,4vw,4rem)] font-extrabold leading-[0.8] tracking-[-0.06em]">
                G33
              </strong>
              <span className="mono-label rotate-180 [writing-mode:vertical-rl]">
                Providencia · Santiago
              </span>
            </div>
          </div>
          <div className="flex aspect-[4/5] flex-col justify-between bg-foreground p-5 text-background">
            <span className="mono-label">FOTO EQUIPO</span>
            <div className="flex items-end justify-between gap-2">
              <strong className="text-[clamp(2rem,4vw,4rem)] font-extrabold leading-[0.8] tracking-[-0.06em]">
                33⅓
              </strong>
              <span className="mono-label rotate-180 [writing-mode:vertical-rl]">
                Cada copia cuenta
              </span>
            </div>
          </div>
        </div>
      </section>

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

      <section className="flex flex-wrap items-end justify-between gap-6 px-6 py-12 md:px-8">
        <div>
          <p className="mono-label text-muted-foreground">Visítanos</p>
          <h2 className="display-section mt-2">Pasa a escuchar.</h2>
          <p className="mt-2 text-muted-foreground">
            {site.addressFull} · {site.schedule}
          </p>
        </div>
        <Link
          href={site.mapsUrl}
          target="_blank"
          rel="noreferrer"
          className={cn(
            buttonVariants({ variant: "noShadow" }),
            "h-auto border border-border bg-main px-6 py-4 font-bold shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
          )}
        >
          Ver cómo llegar →
        </Link>
      </section>
    </Container>
  );
}
