import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { OrderDetailView } from "@/components/dashboard/order-detail-view";
import { makeAdminOrder, makeVendorOrder } from "./fixtures";

describe("OrderDetailView", () => {
  it("muestra al admin los datos del cliente y todos los ítems", () => {
    render(
      <OrderDetailView
        order={makeAdminOrder()}
        role="ADMIN"
        backLabel="Volver a Pedidos"
        onBack={vi.fn()}
      />,
    );

    expect(screen.getByText("cliente@gmail.com")).toBeInTheDocument();
    expect(screen.getByText("Av. Providencia 1234")).toBeInTheDocument();
    expect(screen.getByText("Kind of Blue")).toBeInTheDocument();
    expect(screen.getByText("Discovery")).toBeInTheDocument();
    expect(screen.getByText("Total del pedido")).toBeInTheDocument();
    expect(screen.getByText("Notas del cliente")).toBeInTheDocument();
    expect(screen.getByText("Dejar en conserjería")).toBeInTheDocument();
  });

  it("oculta al vendedor los datos personales y los ítems ajenos", () => {
    render(
      <OrderDetailView
        order={makeVendorOrder()}
        role="VENDEDOR"
        backLabel="Volver a Pedidos"
        onBack={vi.fn()}
      />,
    );

    expect(screen.getByText("Subtotal vendedor")).toBeInTheDocument();
    expect(screen.getByText("Kind of Blue")).toBeInTheDocument();

    expect(screen.queryByText("cliente@gmail.com")).not.toBeInTheDocument();
    expect(screen.queryByText("Av. Providencia 1234")).not.toBeInTheDocument();
    expect(screen.queryByText("Discovery")).not.toBeInTheDocument();
    expect(screen.queryByText("Total del pedido")).not.toBeInTheDocument();
    expect(screen.queryByText("Notas del cliente")).not.toBeInTheDocument();
  });
});
