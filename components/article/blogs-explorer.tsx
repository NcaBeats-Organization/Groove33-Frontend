"use client";

import { useEffect, useState } from "react";

import { ArticleExplorer } from "@/components/article/article-explorer";
import { BlogsSkeleton } from "@/components/ui/skeletons";
import { catalogApi } from "@/lib/api/catalog";
import { toArticle } from "@/lib/api/mappers";
import { useDelayedLoading } from "@/lib/hooks/use-delayed-loading";
import type { Article } from "@/lib/types";

export function BlogsExplorer() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const showSkeleton = useDelayedLoading(loading);

  useEffect(() => {
    void catalogApi
      .blogs({ size: 30 })
      .then((page) => setArticles(page.content.map(toArticle)))
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return showSkeleton ? <BlogsSkeleton /> : null;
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
