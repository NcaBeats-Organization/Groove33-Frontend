"use client";

import Link from "next/link";
import { useState } from "react";

import { ArticleCard } from "@/components/article/article-card";
import type { Article, ArticleCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ArticleExplorer({ articles }: { articles: Article[] }) {
  const [category, setCategory] = useState<"Todo" | ArticleCategory>("Todo");
  const [featured, ...rest] = articles;
  const categories: Array<"Todo" | ArticleCategory> = [
    "Todo",
    ...Array.from(new Set(rest.map((article) => article.category))),
  ];
  const filtered =
    category === "Todo"
      ? rest
      : rest.filter((article) => article.category === category);

  return (
    <>
      <article className="grid border-b border-border lg:grid-cols-[1.05fr_1fr]">
        <Link
          href={`/blogs/${featured.slug}`}
          className="flex min-h-[320px] flex-col justify-between border-b border-border p-6 md:p-8 lg:border-b-0 lg:border-r"
          style={{
            background: featured.coverColor,
            color: featured.coverTextColor,
          }}
        >
          <span className="mono-label">Imagen destacada</span>
          <span className="text-[clamp(4rem,10vw,9rem)] font-extrabold leading-[0.75] tracking-[-0.08em]">
            G33
          </span>
          <span className="mono-label">{featured.date}</span>
        </Link>
        <div className="flex flex-col justify-center gap-5 p-6 md:p-10">
          <p className="mono-label text-muted-foreground">
            Destacado · {featured.category} · {featured.date}
          </p>
          <h2 className="text-[clamp(2rem,4vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
            <Link href={`/blogs/${featured.slug}`} className="hover:underline">
              {featured.title}
            </Link>
          </h2>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            {featured.excerpt}
          </p>
          <Link
            href={`/blogs/${featured.slug}`}
            className="w-fit border border-border bg-main px-5 py-3 text-sm font-bold shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
          >
            Leer artículo →
          </Link>
        </div>
      </article>

      <div className="flex flex-wrap items-center gap-2 border-b border-border px-6 py-4 md:px-8">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={cn(
              "border border-border px-4 py-2 text-sm font-semibold",
              category === item
                ? "bg-foreground text-background"
                : "bg-background hover:bg-main",
            )}
          >
            {item}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <div className="px-6 py-16 text-center">
          <p className="text-2xl font-extrabold tracking-[-0.04em]">
            No hay artículos en esta categoría.
          </p>
          <button
            type="button"
            onClick={() => setCategory("Todo")}
            className="mt-4 border border-border bg-main px-4 py-2 text-sm font-bold"
          >
            Ver todo
          </button>
        </div>
      )}
    </>
  );
}
