"use client";

import { useEffect, useState } from "react";

import { catalogApi } from "@/lib/api/catalog";
import { toProduct } from "@/lib/api/mappers";
import type { Category } from "@/lib/api/types";
import type { Product } from "@/lib/types";

export function useCatalogProducts() {
  const [items, setItems] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadAllProducts = async () => {
      const first = await catalogApi.products({ size: 48 });
      const content = [...first.content];

      for (let page = 1; page < first.totalPages; page += 1) {
        const next = await catalogApi.products({ page, size: 48 });
        content.push(...next.content);
      }

      return content;
    };

    void Promise.all([
      loadAllProducts(),
      catalogApi.categories().catch(() => [] as Category[]),
    ])
      .then(([content, categoryList]) => {
        if (!active) return;
        setItems(content.map((product) => toProduct(product)));
        setCategories(categoryList);
      })
      .catch(() => {
        if (active) {
          setItems([]);
          setLoadError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { items, categories, loading, loadError };
}
