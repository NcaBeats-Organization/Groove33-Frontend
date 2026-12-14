import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";

import { ArticleCard } from "@/components/article/article-card";
import { getBlogsCached } from "@/lib/api/catalog-cache";
import { toArticle } from "@/lib/api/mappers";

export async function RelatedArticles({
  currentSlug,
}: {
  currentSlug: string;
}) {
  await connection();

  let related: ReturnType<typeof toArticle>[] = [];
  try {
    const page = await getBlogsCached({ size: 6 });
    related = page.content
      .filter((item) => item.slug !== currentSlug)
      .slice(0, 3)
      .map(toArticle);
  } catch {
    related = [];
  }

  return (
    <section className="border-t border-border px-6 py-10 md:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h2 className="display-section">Sigue leyendo</h2>
        <Link
          href="/blogs"
          className="mono-label inline-flex items-center gap-1.5 border-b border-foreground pb-0.5 font-bold hover:text-main"
        >
          Todos los blogs
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      {related.length > 0 ? (
        <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <ArticleCard key={item.slug} article={item} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No hay más artículos publicados.
        </p>
      )}
    </section>
  );
}
