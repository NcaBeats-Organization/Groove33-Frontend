import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CatalogClient } from "@/components/store/catalog-client";
import { catalogApi } from "@/lib/api/catalog";
import type { ProductSummary } from "@/lib/api/types";
import { useCartStore } from "@/lib/stores/cart-store";
import { useSessionStore } from "@/lib/stores/session-store";
import { makeCategory, makePage, makeProduct } from "./fixtures";

const { replace, searchParamsRef } = vi.hoisted(() => ({
  replace: vi.fn(),
  searchParamsRef: { current: new URLSearchParams() },
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => searchParamsRef.current,
  usePathname: () => "/catalogo",
  useRouter: () => ({
    replace,
    push: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@/lib/api/catalog", () => ({
  catalogApi: {
    products: vi.fn(),
    categories: vi.fn(),
  },
}));

function mockCatalog(products: ProductSummary[]) {
  vi.mocked(catalogApi.products).mockResolvedValue(makePage(products));
}

beforeEach(() => {
  replace.mockClear();
  searchParamsRef.current = new URLSearchParams();
  vi.mocked(catalogApi.products).mockReset();
  vi.mocked(catalogApi.categories).mockReset();
  vi.mocked(catalogApi.categories).mockResolvedValue([makeCategory()]);
  useSessionStore.setState({ user: null, status: "anonymous" });
  useCartStore.setState({
    items: [],
    totalItems: 0,
    subtotal: 0,
    hydrated: true,
  });
});

describe("CatalogClient", () => {
  it("renderiza todos los productos que devuelve la API", async () => {
    mockCatalog([
      makeProduct({ title: "Kind of Blue", price: 19990, finalPrice: 19990 }),
      makeProduct({ title: "Blue Train", price: 24990, finalPrice: 24990 }),
      makeProduct({ title: "Discovery", price: 32990, finalPrice: 32990 }),
    ]);

    render(<CatalogClient />);

    expect(
      await screen.findByRole("heading", { name: "Kind of Blue", level: 3 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Blue Train", level: 3 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Discovery", level: 3 }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("No pudimos cargar el catálogo."),
    ).not.toBeInTheDocument();
  });

  it("filtra usados en oferta desde la URL", async () => {
    searchParamsRef.current = new URLSearchParams("estado=usado&oferta=1");
    mockCatalog([
      makeProduct({
        title: "Kind of Blue",
        used: true,
        discountPercent: 20,
        price: 19990,
        finalPrice: 15990,
      }),
      makeProduct({
        title: "Blue Train",
        used: true,
        discountPercent: 0,
        price: 24990,
        finalPrice: 24990,
      }),
      makeProduct({
        title: "Discovery",
        used: false,
        discountPercent: 15,
        price: 32990,
        finalPrice: 27990,
      }),
    ]);

    render(<CatalogClient />);

    expect(
      await screen.findByRole("heading", { name: "Kind of Blue", level: 3 }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Blue Train", level: 3 }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Discovery", level: 3 }),
    ).not.toBeInTheDocument();
  });

  it("ordena por precio de menor a mayor desde la URL", async () => {
    searchParamsRef.current = new URLSearchParams("orden=precio-asc");
    mockCatalog([
      makeProduct({ title: "Caro", price: 30000, finalPrice: 30000 }),
      makeProduct({ title: "Barato", price: 10000, finalPrice: 10000 }),
      makeProduct({ title: "Medio", price: 20000, finalPrice: 20000 }),
    ]);

    render(<CatalogClient />);

    const headings = await screen.findAllByRole("heading", { level: 3 });

    expect(headings.map((heading) => heading.textContent)).toEqual([
      "Barato",
      "Medio",
      "Caro",
    ]);
  });

  it("muestra el error solo cuando la API falla", async () => {
    vi.mocked(catalogApi.products).mockRejectedValue(new Error("sin conexión"));

    render(<CatalogClient />);

    expect(
      await screen.findByText("No pudimos cargar el catálogo."),
    ).toBeInTheDocument();
  });
});
