"use client";

import { useEffect, useState } from "react";

import { ArticleExplorer } from "@/components/article/article-explorer";
import { catalogApi } from "@/lib/api/catalog";
import { toArticle } from "@/lib/api/mappers";
import type { Article } from "@/lib/types";

export function BlogsExplorer() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void catalogApi
      .blogs({ size: 30 })
      .then((page) => setArticles(page.content.map(toArticle)))
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid place-items-center px-6 py-20 text-muted-foreground">
        <p className="mono-label">Cargando blogs…</p>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="px-6 py-20 text-center text-muted-foreground">
        <p className="mono-label">Todavía no hay artículos publicados.</p>
      </div>
    );
  }

  return <ArticleExplorer articles={articles} />;
}
