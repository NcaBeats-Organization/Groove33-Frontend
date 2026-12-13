import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { ArticleCard } from "@/components/article/article-card";
import { Container } from "@/components/layout/container";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getBlogCached, getBlogsCached } from "@/lib/api/catalog-cache";
import { ApiError } from "@/lib/api/client";
import { toArticle } from "@/lib/api/mappers";
import type { Blog } from "@/lib/api/types";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  try {
    const blog = await getBlogCached(slug);
    return { title: blog.title, description: blog.excerpt };
  } catch {
    return { title: "Artículo no encontrado" };
  }
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let blog: Blog;
  try {
    blog = await getBlogCached(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  const article = toArticle(blog);

  let related: ReturnType<typeof toArticle>[] = [];
  try {
    const page = await getBlogsCached({ size: 6 });
    related = page.content
      .filter((item) => item.slug !== blog.slug)
      .slice(0, 3)
      .map(toArticle);
  } catch {
    related = [];
  }

  return (
    <Container>
      <div className="border-b border-border px-6 py-4 md:px-8">
        <Breadcrumb>
          <BreadcrumbList className="mono-label text-muted-foreground">
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/blogs" />}>
                Blogs
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage className="text-foreground">
                Artículo
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <article>
        <header className="mx-auto flex max-w-4xl flex-col gap-5 px-6 pb-8 pt-10 md:px-8">
          <p className="mono-label text-muted-foreground">Blog</p>
          <h1 className="text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.055em]">
            {article.title}
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            {article.excerpt}
          </p>
          <div className="mono-label flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-4 text-muted-foreground">
            <span>{article.date}</span>
          </div>
        </header>

        <div className="px-6 md:px-8">
          <div
            className="relative flex aspect-[21/9] flex-col justify-between overflow-hidden border border-border p-6 md:p-10"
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
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/5" />
              </>
            ) : null}
            {article.imageUrl ? null : (
              <span className="relative z-10 text-[clamp(3rem,10vw,9rem)] font-extrabold leading-[0.75] tracking-[-0.08em]">
                G33
              </span>
            )}
            <span className="relative z-10 mono-label">{article.date}</span>
          </div>
        </div>

        <div className="mx-auto grid max-w-3xl gap-8 px-6 py-12 md:px-8">
          <div className="prose-g33 whitespace-pre-line">
            {article.content}
          </div>
        </div>
      </article>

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
        <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <ArticleCard key={item.slug} article={item} />
          ))}
        </div>
      </section>

    </Container>
  );
}
