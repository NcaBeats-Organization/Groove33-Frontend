import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { useAuthGateStore } from "@/lib/stores/auth-gate-store";
import { useCartStore } from "@/lib/stores/cart-store";
import { useSessionStore } from "@/lib/stores/session-store";

beforeEach(() => {
  useSessionStore.setState({ user: null, status: "anonymous" });
  useCartStore.setState({
    items: [],
    totalItems: 0,
    subtotal: 0,
    hydrated: true,
  });
  useAuthGateStore.setState({ open: false, pending: null });
  sessionStorage.clear();
});

describe("AddToCartButton", () => {
  it("muestra Agotado y se deshabilita cuando no hay stock", () => {
    render(
      <AddToCartButton
        productSlug="kind-of-blue"
        productTitle="Kind of Blue"
        stock={0}
      />,
    );

    expect(screen.getByRole("button", { name: "Agotado" })).toBeDisabled();
  });

  it("abre el login si un usuario anónimo intenta agregar", async () => {
    const user = userEvent.setup();

    render(
      <AddToCartButton
        productSlug="kind-of-blue"
        productTitle="Kind of Blue"
        stock={5}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Añadir +" }));

    expect(useAuthGateStore.getState().open).toBe(true);
    expect(useAuthGateStore.getState().pending).toMatchObject({
      slug: "kind-of-blue",
      title: "Kind of Blue",
    });
  });
});
