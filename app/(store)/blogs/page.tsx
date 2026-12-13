import { BlogsExplorer } from "@/components/article/blogs-explorer";
import { BlogsHeader } from "@/components/article/blogs-header";
import { Container } from "@/components/layout/container";

export const metadata = {
  title: "Blogs",
  description:
    "Música, discos y cultura de surco. Artículos, guías y entrevistas de Groove33.",
};

export default function BlogsPage() {
  return (
    <Container>
      <BlogsHeader />
      <BlogsExplorer />
    </Container>
  );
}
