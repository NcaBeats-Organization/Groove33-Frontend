import { describe, expect, it, vi } from "vitest";

import { catalogApi } from "@/lib/api/catalog";
import { apiFetch } from "@/lib/api/client";

vi.mock("@/lib/api/client", () => ({
  apiFetch: vi.fn(),
}));

describe("catalogApi.products", () => {
  it("envía múltiples categorías como parámetros repetidos", async () => {
    vi.mocked(apiFetch).mockResolvedValue({} as never);

    await catalogApi.products({
      category: ["jazz", "rock"],
      page: 1,
      size: 9,
      sort: "precio-asc",
    });

    expect(apiFetch).toHaveBeenCalledWith(
      "/api/v1/products?category=jazz&category=rock&page=1&size=9&sort=precio-asc",
      undefined,
    );
  });
});
