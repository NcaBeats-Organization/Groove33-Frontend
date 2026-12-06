import Image from "next/image";
import Link from "next/link";

import type { Article } from "@/lib/types";

export function ArticleCard({
  article,
  className,
}: {
  article: Article;
  className?: string;
}) {
  return (
    <article className={className}>
      <Link href={`/blogs/${article.slug}`} className="group flex h-full flex-col bg-background">
        <div
          className="relative flex aspect-[16/10] flex-col justify-between overflow-hidden border-b border-border p-4"
          style={{
            background: article.coverColor,
            color: article.imageUrl ? "#EFEAE0" : article.coverTextColor,
          }}
        >
          {article.imageUrl ? (
            <>
              <Image
                src={article.imageUrl}
                alt={`Portada de ${article.title}`}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/5" />
            </>
          ) : null}
          <span className="relative z-10 mono-label">Blog</span>
          {article.imageUrl ? null : (
            <span className="relative z-10 text-[clamp(2rem,4vw,3.5rem)] font-extrabold leading-[0.8] tracking-[-0.06em]">
              G33
            </span>
          )}
          <span className="relative z-10 mono-label">{article.date}</span>
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5">
          <p className="mono-label text-muted-foreground">
            {article.readTime} min de lectura
          </p>
          <h3 className="text-2xl font-extrabold leading-[0.95] tracking-[-0.04em] group-hover:underline">
            {article.title}
          </h3>
          <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
            {article.excerpt}
          </p>
          <span className="text-sm font-bold underline underline-offset-4">
            Leer →
          </span>
        </div>
      </Link>
    </article>
  );
}
