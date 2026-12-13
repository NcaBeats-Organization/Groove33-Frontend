import { describe, expect, it } from "vitest";

import { resolveApiUrl } from "@/lib/api/config";

describe("resolveApiUrl", () => {
  it("usa localhost en desarrollo cuando falta la variable", () => {
    expect(resolveApiUrl(undefined, "development")).toBe(
      "http://localhost:8080",
    );
  });

  it("falla en producción cuando falta la variable", () => {
    expect(() => resolveApiUrl(undefined, "production")).toThrow(
      /NEXT_PUBLIC_API_URL/,
    );
  });

  it("normaliza la URL y quita las barras finales", () => {
    expect(resolveApiUrl("https://api.groove33.cl///", "production")).toBe(
      "https://api.groove33.cl",
    );
  });

  it("rechaza localhost en producción", () => {
    expect(() => resolveApiUrl("http://localhost:8081", "production")).toThrow(
      /localhost/,
    );
  });

  it("rechaza URLs inválidas", () => {
    expect(() => resolveApiUrl("api.groove33.cl", "development")).toThrow(
      /URL absoluta/,
    );
  });
});
