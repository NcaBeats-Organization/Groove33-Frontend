import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CatalogClient } from "@/components/store/catalog/catalog-client";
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

function renderCatalog(
  products: ProductSummary[],
  page: Parameters<typeof makePage>[1] = {},
) {
  return render(
    <CatalogClient
      initialPage={makePage(products, page)}
      categories={[makeCategory()]}
    />,
  );
}

beforeEach(() => {
  replace.mockClear();
  searchParamsRef.current = new URLSearchParams();
  useSessionStore.setState({ user: null, status: "anonymous" });
  useCartStore.setState({
    items: [],
    totalItems: 0,
    subtotal: 0,
    hydrated: true,
  });
});

describe("CatalogClient", () => {
  it("renderiza los productos de la página recibida", () => {
    renderCatalog([
      makeProduct({ title: "Kind of Blue" }),
      makeProduct({ title: "Blue Train" }),
      makeProduct({ title: "Discovery" }),
    ]);

    expect(
      screen.getByRole("heading", { name: "Kind of Blue", level: 3 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Blue Train", level: 3 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Discovery", level: 3 }),
    ).toBeInTheDocument();
  });

  it("muestra el estado vacío cuando la página no trae productos", () => {
    renderCatalog([]);

    expect(
      screen.getByText("No encontramos discos con esos filtros."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Limpiar filtros" }),
    ).toBeInTheDocument();
  });

  it("actualiza la URL al filtrar por usados", async () => {
    const user = userEvent.setup();
    renderCatalog([makeProduct({ title: "Kind of Blue", used: true })]);

    const [usedCheckbox] = screen.getAllByRole("checkbox", {
      name: "Usados",
    });

    await user.click(usedCheckbox);

    expect(replace).toHaveBeenCalledWith("/catalogo?estado=usado", {
      scroll: false,
    });
  });

  it("actualiza la URL al cambiar de página", async () => {
    const user = userEvent.setup();
    renderCatalog([makeProduct({ title: "Kind of Blue" })], {
      size: 9,
      totalElements: 12,
      totalPages: 2,
      last: false,
    });

    await user.click(screen.getByRole("button", { name: "2" }));

    expect(replace).toHaveBeenCalledWith("/catalogo?pagina=2", {
      scroll: false,
    });
  });
});
