"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Container } from "@/components/layout/container";
import { Button, buttonVariants } from "@/components/ui/button";

export function RouteError({
  error,
  eyebrow,
  title,
  description,
  retry,
}: {
  error?: unknown;
  eyebrow: string;
  title: string;
  description: string;
  retry: () => void;
}) {
  useEffect(() => {
    if (error) console.error(error);
  }, [error]);

  return (
    <Container>
      <div className="grid place-items-center gap-4 px-6 py-20 text-center">
        <p className="mono-label text-muted-foreground">{eyebrow}</p>
        <h1 className="text-3xl font-extrabold tracking-[-0.04em]">
          {title}
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">{description}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={retry}>
            Reintentar
          </Button>
          <Link href="/" className={buttonVariants({ variant: "neutral" })}>
            Volver al inicio
          </Link>
        </div>
      </div>
    </Container>
  );
}
