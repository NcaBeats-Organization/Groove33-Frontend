import { Suspense } from "react";

import { BlogsHeader } from "@/components/article/blogs-header";
import { Container } from "@/components/layout/container";
import { BlogsSkeleton } from "@/components/ui/skeletons";

import { BlogsResults } from "./blogs-results";

export const metadata = {
  title: "Blogs",
  description:
    "Música, discos y cultura de surco. Artículos, guías y entrevistas de Groove33.",
};

export default function BlogsPage() {
  return (
    <Container>
      <BlogsHeader />
      <Suspense fallback={<BlogsSkeleton />}>
        <BlogsResults />
      </Suspense>
    </Container>
  );
}
