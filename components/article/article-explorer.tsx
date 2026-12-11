import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ArticleCard } from "@/components/article/article-card";
import type { Article } from "@/lib/types";

export function ArticleExplorer({ articles }: { articles: Article[] }) {
  const [featured, ...rest] = articles;

  return (
    <>
      <article className="grid border-b border-border lg:grid-cols-[1.05fr_1fr]">
        <Link
          href={`/blogs/${featured.slug}`}
          className="relative flex min-h-[320px] flex-col justify-between overflow-hidden border-b border-border p-6 md:p-8 lg:border-b-0 lg:border-r"
          style={{
            background: featured.coverColor,
            color: featured.imageUrl ? "#EFEAE0" : featured.coverTextColor,
          }}
        >
          {featured.imageUrl ? (
            <>
              <Image
                src={featured.imageUrl}
                alt={`Portada de ${featured.title}`}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
            </>
          ) : null}
          {featured.imageUrl ? null : (
            <span className="relative z-10 text-[clamp(4rem,10vw,9rem)] font-extrabold leading-[0.75] tracking-[-0.08em]">
              G33
            </span>
          )}
          <span className="relative z-10 mono-label">{featured.date}</span>
        </Link>
        <div className="flex flex-col justify-center gap-5 p-6 md:p-10">
          <p className="mono-label text-muted-foreground">
            Destacado · {featured.date}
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
            className="inline-flex w-fit items-center gap-2 border border-border bg-main px-5 py-3 text-sm font-bold shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
          >
            Leer artículo
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </article>

      {rest.length > 0 ? (
        <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : null}
    </>
  );
}
