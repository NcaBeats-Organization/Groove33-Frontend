import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

export function AuthFormSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-4 w-64" />
      </div>
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-px w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-4 w-48" />
    </div>
  );
}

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
