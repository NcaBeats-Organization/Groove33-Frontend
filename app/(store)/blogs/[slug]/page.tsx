import Link from "next/link";
import { notFound } from "next/navigation";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { ArticleCard } from "@/components/article/article-card";
import { NewsletterForm } from "@/components/article/newsletter-form";
import { ShareButtons } from "@/components/article/share-buttons";
import { Container } from "@/components/layout/container";
import { CoverArt } from "@/components/store/cover-art";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { catalogApi } from "@/lib/api/catalog";
import { toArticle, toProduct } from "@/lib/api/mappers";
import { formatCLP } from "@/lib/format";
import type { Blog } from "@/lib/api/types";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  try {
    const blog = await catalogApi.blog(slug);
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
    blog = await catalogApi.blog(slug);
  } catch {
    notFound();
  }
  const article = toArticle(blog);

  let product: ReturnType<typeof toProduct> | undefined;
  if (blog.relatedProductSlug) {
    try {
      product = toProduct(await catalogApi.product(blog.relatedProductSlug));
    } catch {
      product = undefined;
    }
  }

  let related: ReturnType<typeof toArticle>[] = [];
  try {
    const page = await catalogApi.blogs({ size: 6 });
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
                {article.category}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <article>
        <header className="mx-auto flex max-w-4xl flex-col gap-5 px-6 pb-8 pt-10 md:px-8">
          <p className="mono-label text-muted-foreground">{article.category}</p>
          <h1 className="text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.055em]">
            {article.title}
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            {article.excerpt}
          </p>
          <div className="mono-label flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-4 text-muted-foreground">
            <span>Por {article.author}</span>
            <span>{article.date}</span>
            <span>{article.readTime} min de lectura</span>
          </div>
        </header>

        <div className="px-6 md:px-8">
          <div
            className="flex aspect-[21/9] flex-col justify-between border border-border p-6 md:p-10"
            style={{
              background: article.coverColor,
              color: article.coverTextColor,
            }}
          >
            <span className="mono-label">Imagen de portada</span>
            <span className="text-[clamp(3rem,10vw,9rem)] font-extrabold leading-[0.75] tracking-[-0.08em]">
              G33
            </span>
            <span className="mono-label">{article.category} · {article.date}</span>
          </div>
        </div>

        <div className="mx-auto grid max-w-3xl gap-8 px-6 py-12 md:px-8">
          <div className="prose-g33">
            {article.content.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <blockquote className="border-y border-border py-8 text-[clamp(1.6rem,3vw,2.4rem)] font-extrabold leading-[1.1] tracking-[-0.04em]">
            “{article.quote}”
          </blockquote>

          <ShareButtons title={article.title} />
        </div>

        {product ? (
          <div className="mx-6 mb-12 flex flex-wrap items-center gap-5 border border-border bg-secondary-background p-5 md:mx-8">
            <div className="w-24 shrink-0">
              <CoverArt product={product} compact />
            </div>
            <div className="min-w-0 flex-1">
              <p className="mono-label text-muted-foreground">
                Disco mencionado
              </p>
              <p className="mt-1 text-xl font-extrabold tracking-[-0.03em]">
                {product.artist} — {product.title}
              </p>
              <p className="mono-label mt-1 text-muted-foreground">
                {formatCLP(product.price)} · Stock {product.stock}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/discos/${product.slug}`}
                className="border border-border bg-foreground px-4 py-3 text-sm font-bold text-background hover:bg-[#2a2a2a]"
              >
                Ver disco
              </Link>
              <AddToCartButton productSlug={product.slug} productTitle={product.title} stock={product.stock} />
            </div>
          </div>
        ) : null}
      </article>

      <section className="border-t border-border px-6 py-10 md:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 className="display-section">Sigue leyendo</h2>
          <Link
            href="/blogs"
            className="mono-label border-b border-foreground pb-0.5 font-bold hover:text-main"
          >
            Todos los blogs →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <ArticleCard key={item.slug} article={item} />
          ))}
        </div>
      </section>

      <section className="border-t border-border p-6 md:p-8">
        <NewsletterForm />
      </section>
    </Container>
  );
}
