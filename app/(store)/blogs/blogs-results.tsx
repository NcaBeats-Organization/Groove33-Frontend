import { connection } from "next/server";

import { ArticleExplorer } from "@/components/article/article-explorer";
import { getBlogsCached } from "@/lib/api/catalog-cache";
import { toArticle } from "@/lib/api/mappers";

export async function BlogsResults() {
  await connection();

  const page = await getBlogsCached({ size: 30 });
  const articles = page.content.map(toArticle);

  if (articles.length === 0) {
    return (
      <div className="px-6 py-20 text-center text-muted-foreground">
        <p className="mono-label">Todavía no hay artículos publicados.</p>
      </div>
    );
  }

  return <ArticleExplorer articles={articles} />;
}
