import { BlogsHeader } from "@/components/article/blogs-header";
import { Container } from "@/components/layout/container";
import { BlogsSkeleton } from "@/components/ui/skeletons";

export default function BlogsLoading() {
  return (
    <Container>
      <BlogsHeader />
      <BlogsSkeleton />
    </Container>
  );
}
