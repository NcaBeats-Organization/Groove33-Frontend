import { BlogsExplorer } from "@/components/article/blogs-explorer";
import { NewsletterForm } from "@/components/article/newsletter-form";
import { Container } from "@/components/layout/container";

export const metadata = {
  title: "Blogs",
  description:
    "Música, discos y cultura de surco. Artículos, guías y entrevistas de Groove33.",
};

export default function BlogsPage() {
  return (
    <Container>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8">
        <div>
          <p className="mono-label text-muted-foreground">Lecturas de bodega</p>
          <h1 className="display-title mt-3">Blogs</h1>
        </div>
        <p className="mono-label max-w-xs pb-2 text-muted-foreground">
          Música, discos y cultura de surco
        </p>
      </header>

      <BlogsExplorer />

      <section className="border-t border-border p-6 md:p-8">
        <NewsletterForm />
      </section>
    </Container>
  );
}
