import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AccountOrdersPanel } from "@/components/account/account-orders-panel";
import { AccountOverview } from "@/components/account/account-overview";
import { AccountSecurityPanel } from "@/components/account/account-security-panel";
import { mapUser } from "@/lib/stores/session-store";
import { makeApiUser, makeFullOrder } from "./fixtures";

describe("paneles de cuenta", () => {
  it("muestra el resumen y los pedidos del usuario", () => {
    const user = mapUser(makeApiUser());

    render(
      <AccountOverview
        user={user}
        ordersCount={3}
        pendingPayments={1}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Hola, Nico." }),
    ).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("enlaza cada pedido a su seguimiento", () => {
    render(<AccountOrdersPanel orders={[makeFullOrder()]} />);

    expect(screen.getByText("#G33-1042")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /G33-1042/ }),
    ).toHaveAttribute("href", "/mi-cuenta/pedidos/G33-1042");
  });

  it("dispara las acciones de sesión y eliminación", async () => {
    const user = userEvent.setup();
    const onSignOut = vi.fn();
    const onDelete = vi.fn();

    render(
      <AccountSecurityPanel
        user={mapUser(makeApiUser())}
        busy={false}
        onSignOut={onSignOut}
        onDelete={onDelete}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Cerrar sesión" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Eliminar mi cuenta" }),
    );

    expect(onSignOut).toHaveBeenCalledOnce();
    expect(onDelete).toHaveBeenCalledOnce();
  });
});
