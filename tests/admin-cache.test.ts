import { beforeEach, describe, expect, it, vi } from "vitest";

import type {
  BlogPayload,
  ProductPayload,
} from "@/lib/api/admin";

const { apiFetch, invalidateStoreTags } = vi.hoisted(() => ({
  apiFetch: vi.fn(),
  invalidateStoreTags: vi.fn(),
}));

vi.mock("@/lib/api/client", () => ({
  apiFetch,
  jsonBody: (value: unknown) => JSON.stringify(value),
}));

vi.mock("@/lib/actions/invalidate-store", () => ({
  invalidateStoreTags,
}));

import { adminApi, vendorApi } from "@/lib/api/admin";

beforeEach(() => {
  apiFetch.mockReset();
  invalidateStoreTags.mockReset();
  apiFetch.mockResolvedValue({});
  invalidateStoreTags.mockResolvedValue(undefined);
});

describe("invalidación de cache en mutaciones", () => {
  it("invalida productos y categorías al crear un producto", async () => {
    await adminApi.createProduct({} as ProductPayload);

    expect(invalidateStoreTags).toHaveBeenCalledWith([
      "products",
      "categories",
    ]);
  });

  it("invalida blogs al crear un artículo", async () => {
    await adminApi.createBlog({} as BlogPayload);

    expect(invalidateStoreTags).toHaveBeenCalledWith(["blogs"]);
  });

  it("invalida productos y categorías al editar un producto de vendedor", async () => {
    await vendorApi.updateProduct(7, {} as ProductPayload);

    expect(invalidateStoreTags).toHaveBeenCalledWith([
      "products",
      "categories",
    ]);
  });

  it("no invalida si la mutación falla", async () => {
    apiFetch.mockRejectedValue(new Error("falló"));

    await expect(
      adminApi.deleteProduct(1),
    ).rejects.toThrow("falló");

    expect(invalidateStoreTags).not.toHaveBeenCalled();
  });
});
