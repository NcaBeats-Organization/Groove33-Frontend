import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DashboardPagination } from "@/components/dashboard/dashboard-pagination";

describe("DashboardPagination", () => {
  it("muestra la página y el total de registros", () => {
    render(
      <DashboardPagination
        page={0}
        totalPages={3}
        totalElements={45}
        onPageChange={vi.fn()}
      />,
    );

    expect(
      screen.getByText("Página 1 de 3 · 45 registros"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Anterior" }),
    ).toBeDisabled();
  });

  it("navega a la página siguiente y anterior", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    const { rerender } = render(
      <DashboardPagination
        page={0}
        totalPages={3}
        totalElements={45}
        onPageChange={onPageChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(onPageChange).toHaveBeenCalledWith(1);

    rerender(
      <DashboardPagination
        page={2}
        totalPages={3}
        totalElements={45}
        onPageChange={onPageChange}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Siguiente" }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Anterior" }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });
});
