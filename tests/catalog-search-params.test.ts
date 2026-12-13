import { describe, expect, it } from "vitest";

import { parseCatalogSearchParams } from "@/lib/catalog/search-params";

describe("parseCatalogSearchParams", () => {
  it("mapea filtros, orden y página a la query del backend", () => {
    const query = parseCatalogSearchParams({
      estado: "usado",
      oferta: "1",
      genero: ["jazz", "rock"],
      orden: "precio-asc",
      pagina: "2",
    });

    expect(query).toMatchObject({
      used: true,
      onSale: true,
      category: ["jazz", "rock"],
      sort: "precio-asc",
      page: 1,
      size: 9,
    });
  });

  it("usa valores por defecto sin filtros en la URL", () => {
    const query = parseCatalogSearchParams({});

    expect(query).toMatchObject({
      used: undefined,
      onSale: undefined,
      category: undefined,
      sort: "recientes",
      page: 0,
      size: 9,
    });
  });
});
