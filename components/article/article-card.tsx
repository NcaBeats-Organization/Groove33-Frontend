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
          className="flex aspect-[16/10] flex-col justify-between border-b border-border p-4"
          style={{ background: article.coverColor, color: article.coverTextColor }}
        >
          <span className="mono-label">{article.category}</span>
          <span className="text-[clamp(2rem,4vw,3.5rem)] font-extrabold leading-[0.8] tracking-[-0.06em]">
            G33
          </span>
          <span className="mono-label">{article.date}</span>
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5">
          <p className="mono-label text-muted-foreground">
            {article.category} · {article.readTime} min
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
