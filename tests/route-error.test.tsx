import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { RouteError } from "@/components/errors/route-error";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("RouteError", () => {
  it("reintenta la carga al presionar Reintentar", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();

    render(
      <RouteError
        eyebrow="Catálogo"
        title="No pudimos cargar el catálogo."
        description="Intenta nuevamente."
        retry={retry}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(retry).toHaveBeenCalledOnce();
    expect(
      screen.getByRole("link", { name: "Volver al inicio" }),
    ).toHaveAttribute("href", "/");
  });
});
