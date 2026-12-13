import { describe, expect, it } from "vitest";

import { toProduct } from "@/lib/api/mappers";
import {
  filterAndSortProducts,
  type CatalogFilterValues,
} from "@/lib/catalog/filter-products";
import { makeProduct } from "./fixtures";

const baseFilters: CatalogFilterValues = {
  selectedTypes: [],
  selectedGenres: [],
  selectedOnSale: false,
  sort: "recientes",
  genreNameBySlug: new Map<string, string>(),
};

describe("filterAndSortProducts", () => {
  it("filtra usados en oferta", () => {
    const products = [
      toProduct(
        makeProduct({
          title: "Kind of Blue",
          used: true,
          discountPercent: 20,
          price: 19990,
          finalPrice: 15990,
        }),
      ),
      toProduct(
        makeProduct({
          title: "Blue Train",
          used: true,
          discountPercent: 0,
          price: 24990,
          finalPrice: 24990,
        }),
      ),
      toProduct(
        makeProduct({
          title: "Discovery",
          used: false,
          discountPercent: 15,
          price: 32990,
          finalPrice: 27990,
        }),
      ),
    ];

    const result = filterAndSortProducts(products, {
      ...baseFilters,
      selectedTypes: ["usado"],
      selectedOnSale: true,
    });

    expect(result.map((product) => product.title)).toEqual(["Kind of Blue"]);
  });

  it("ordena por precio ascendente", () => {
    const products = [
      toProduct(makeProduct({ title: "Caro", price: 30000, finalPrice: 30000 })),
      toProduct(makeProduct({ title: "Barato", price: 10000, finalPrice: 10000 })),
      toProduct(makeProduct({ title: "Medio", price: 20000, finalPrice: 20000 })),
    ];

    const result = filterAndSortProducts(products, {
      ...baseFilters,
      sort: "precio-asc",
    });

    expect(result.map((product) => product.title)).toEqual([
      "Barato",
      "Medio",
      "Caro",
    ]);
  });
});
