import { Container } from "@/components/layout/container";
import { CatalogHeader } from "@/components/store/catalog/catalog-header";
import { CatalogSkeleton } from "@/components/ui/skeletons";

export default function CatalogLoading() {
  return (
    <Container>
      <CatalogHeader />
      <CatalogSkeleton />
    </Container>
  );
}
