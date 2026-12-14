import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

export function AccountSkeleton() {
  return (
    <Container>
      <div className="grid lg:grid-cols-[260px_1fr]">
        <aside className="border-b border-border p-5 lg:border-b-0 lg:border-r">
          <div className="flex gap-2 overflow-hidden">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-24 shrink-0" />
            ))}
          </div>
        </aside>
        <div className="grid gap-6 p-6 md:p-8">
          <Skeleton className="h-12 w-64" />
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full" />
            ))}
          </div>
          <Skeleton className="h-9 w-52" />
          <div className="grid gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        </div>
      </div>
    </Container>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="flex h-svh overflow-hidden bg-background text-foreground">
      <aside className="hidden w-[260px] shrink-0 flex-col gap-3 border-r-2 border-border bg-secondary-background p-4 lg:flex">
        <Skeleton className="h-10 w-40" />
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
        <div className="mt-auto space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col gap-5 p-4 sm:p-6">
        <Skeleton className="h-9 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-3">
          <Skeleton className="h-72 w-full xl:col-span-2" />
          <Skeleton className="h-72 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </main>
    </div>
  );
}

export function DashboardContentSkeleton() {
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-24 w-full" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Skeleton className="h-72 w-full xl:col-span-2" />
        <Skeleton className="h-72 w-full" />
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export function DashboardListSkeleton() {
  return (
    <div className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="mt-4 grid gap-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="grid gap-3 border-0 bg-background p-4">
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-8 w-24" />
        </div>
      ))}
    </div>
  );
}

export function BlogsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="grid gap-4 bg-background p-5">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-7 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <Container>
      <div className="border-b border-border px-6 py-4 md:px-8">
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="grid lg:grid-cols-[1.05fr_1fr]">
        <div className="border-b border-border p-6 md:p-8 lg:border-b-0 lg:border-r">
          <div className="mx-auto max-w-[560px]">
            <Skeleton className="aspect-square w-full" />
          </div>
        </div>
        <div className="flex flex-col gap-7 p-6 md:p-8 lg:p-10">
          <div className="space-y-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-16 w-4/5" />
            <Skeleton className="h-6 w-1/2" />
          </div>
          <div className="space-y-3 border-y border-border py-5">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-4 w-56" />
            <Skeleton className="h-16 w-full" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-12 w-32" />
            <Skeleton className="h-12 flex-1" />
          </div>
          <div className="space-y-3 border-t border-border pt-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-5 w-full" />
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-border px-6 py-10 md:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="grid border border-border sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="border-b border-r border-border p-5">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-2 h-5 w-28" />
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}

export function BlogDetailSkeleton() {
  return (
    <Container>
      <div className="border-b border-border px-6 py-4 md:px-8">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="mx-auto flex max-w-4xl flex-col gap-5 px-6 pb-8 pt-10 md:px-8">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-16 w-4/5" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="px-6 md:px-8">
        <Skeleton className="aspect-[21/9] w-full" />
      </div>
      <div className="mx-auto grid max-w-3xl gap-4 px-6 py-12 md:px-8">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-5 w-full" />
        ))}
        <Skeleton className="h-5 w-2/3" />
      </div>
    </Container>
  );
}

export function HomeFeaturedSkeleton() {
  return (
    <div className="flex items-center justify-center border-t border-border bg-[#e4ddcc] p-6 md:p-10 lg:border-l lg:border-t-0">
      <div className="w-full max-w-[560px]">
        <div className="mb-4 flex items-center justify-between gap-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="aspect-square w-full" />
        <div className="mt-5 flex items-end justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
    </div>
  );
}

export function HomeLatestSkeleton() {
  return (
    <section className="border-b border-border">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8">
        <div className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-64" />
        </div>
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="grid gap-3 border-0 bg-background p-4">
            <Skeleton className="aspect-square w-full" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-8 w-24" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function HomeCategoriesSkeleton() {
  return (
    <section className="border-b border-border">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8">
        <div className="space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-10 w-72" />
        </div>
        <Skeleton className="h-4 w-36" />
      </div>
      <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="aspect-[4/3] w-full rounded-none" />
        ))}
      </div>
    </section>
  );
}

export function RelatedProductsSkeleton() {
  return (
    <section className="border-t border-border px-6 py-10 md:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-10 w-52" />
        </div>
        <Skeleton className="h-4 w-24" />
      </div>
      <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="grid gap-3 bg-background p-4">
            <Skeleton className="aspect-square w-full" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function RelatedArticlesSkeleton() {
  return (
    <section className="border-t border-border px-6 py-10 md:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <Skeleton className="h-10 w-52" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="grid gap-4 bg-background p-5">
            <Skeleton className="h-44 w-full" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-7 w-4/5" />
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function CartSkeleton() {
  return (
    <div className="grid lg:grid-cols-[1fr_380px]">
      <div className="border-b border-border lg:border-b-0 lg:border-r">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex gap-4 border-b border-border px-6 py-5 last:border-b-0 md:px-8">
            <Skeleton className="aspect-square w-24 shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-6 w-24" />
          </div>
        ))}
      </div>
      <aside className="p-6 md:p-8">
        <Skeleton className="h-72 w-full" />
      </aside>
    </div>
  );
}

export function CheckoutSkeleton() {
  return (
    <div className="grid lg:grid-cols-[1fr_380px]">
      <div className="space-y-6 border-b border-border p-6 lg:border-b-0 lg:border-r md:p-8">
        <Skeleton className="h-7 w-56" />
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
      <aside className="p-6 md:p-8">
        <Skeleton className="h-80 w-full" />
      </aside>
    </div>
  );
}

export function OrderSkeleton() {
  return (
    <Container>
      <div className="grid gap-6 px-6 py-8 md:px-8">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-16 w-full" />
        <div className="grid gap-6 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    </Container>
  );
}
