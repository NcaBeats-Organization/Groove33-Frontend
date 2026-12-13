import { beforeEach, describe, expect, it, vi } from "vitest";

const { updateTag } = vi.hoisted(() => ({
  updateTag: vi.fn(),
}));

vi.mock("next/cache", () => ({
  updateTag,
}));

import { invalidateStoreTags } from "@/lib/actions/invalidate-store";

beforeEach(() => {
  updateTag.mockClear();
});

describe("invalidateStoreTags", () => {
  it("invalida cada tag una sola vez", async () => {
    await invalidateStoreTags(["products", "blogs", "products"]);

    expect(updateTag).toHaveBeenCalledTimes(2);
    expect(updateTag).toHaveBeenCalledWith("products");
    expect(updateTag).toHaveBeenCalledWith("blogs");
  });
});
