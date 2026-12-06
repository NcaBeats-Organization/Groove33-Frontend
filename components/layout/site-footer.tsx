import Link from "next/link";

import { Container } from "@/components/layout/container";
import { navLinks, site } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("border-t border-border bg-background", className)}>
      <Container className="px-4 pb-8 pt-12 md:px-8">
        <div className="flex flex-col gap-10 border-b border-border pb-10">
          <Link
            href="/"
            className="text-[clamp(3rem,13vw,11.875rem)] font-extrabold leading-[0.78] tracking-[-0.07em]"
          >
            {site.name.toUpperCase()}
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Discos nuevos y usados. Cada copia revisada y
              descrita antes de llegar a tus manos.
            </p>
            <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} className="hover:underline">
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <div className="mono-label flex flex-wrap items-center justify-between gap-3 pt-6 text-muted-foreground">
          <span>Atención online · Despacho a todo Chile</span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Creado por</span>
            <a
              href="https://github.com/NcaBeats"
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground"
            >
              Nico
            </a>
            <span>y</span>
            <a
              href="https://github.com/benjaminsotoarrano"
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground"
            >
              Benja
            </a>
          </span>
        </div>
      </Container>
    </footer>
  );
}
