import Image from "next/image";

import {
  DetailField,
  DetailPanel,
  DetailToolbar,
} from "@/components/dashboard/detail-ui";
import type { Blog } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

function statusLabel(status: Blog["status"]) {
  if (status === "PUBLISHED") return "Publicado";
  if (status === "DRAFT") return "Borrador";
  return "Archivado";
}

export function BlogDetailView({
  blog,
  onBack,
}: {
  blog: Blog;
  onBack: () => void;
}) {
  return (
    <div className="grid gap-5">
      <DetailToolbar backLabel="Volver a Blogs" onBack={onBack} />

      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <article className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
          <div
            className="relative flex aspect-[16/9] items-center justify-center overflow-hidden border-2 border-border"
            style={{ background: blog.coverColor, color: blog.coverTextColor }}
          >
            {blog.imageUrl ? (
              <Image
                src={blog.imageUrl}
                alt={`Portada de ${blog.title}`}
                fill
                sizes="(min-width: 1280px) 60vw, 100vw"
                className="object-cover"
              />
            ) : (
              <span className="text-[clamp(3rem,8vw,7rem)] font-extrabold leading-none tracking-[-0.08em]">
                G33
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="border border-border bg-foreground px-2.5 py-1 text-xs font-bold text-background">
              {statusLabel(blog.status)}
            </span>
            <span className="border border-border bg-background px-2.5 py-1 text-xs font-bold">
              {blog.readTime} min de lectura
            </span>
          </div>

          <h2 className="mt-4 text-[clamp(2rem,4vw,3.5rem)] font-extrabold leading-[0.94] tracking-[-0.05em]">
            {blog.title}
          </h2>
          <p className="mt-3 text-muted-foreground">
            Por {blog.author}
            {blog.publishedAt ? ` · ${formatDate(blog.publishedAt)}` : ""}
          </p>

          <p className="mt-5 border-t border-border pt-5 text-lg leading-relaxed">
            {blog.excerpt}
          </p>

          <div className="mt-5 grid gap-4 leading-relaxed text-muted-foreground">
            {blog.content.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {blog.quote ? (
            <blockquote className="mt-6 border-y border-border py-5 text-xl font-extrabold leading-tight tracking-[-0.03em]">
              “{blog.quote}”
            </blockquote>
          ) : null}
        </article>

        <div className="grid content-start gap-5">
          <DetailPanel title="SEO" subtitle="Datos para buscadores">
            <div className="mt-4 grid gap-4">
              <DetailField label="Slug" value={`/blogs/${blog.slug}`} />
              <DetailField label="Meta título" value={blog.title} />
              <DetailField label="Meta descripción" value={blog.excerpt} />
            </div>
          </DetailPanel>

          <DetailPanel title="Registro" subtitle="Información editorial">
            <div className="mt-4 grid gap-4">
              <DetailField label="ID interno" value={String(blog.id)} />
              <DetailField label="Autor" value={blog.author} />
              <DetailField
                label="Publicado"
                value={blog.publishedAt ? formatDate(blog.publishedAt) : "Sin fecha"}
              />
            </div>
          </DetailPanel>
        </div>
      </div>
    </div>
  );
}
