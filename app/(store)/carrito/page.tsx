import { CartView } from "@/components/cart/cart-view";
import { Container } from "@/components/layout/container";

export const metadata = {
  title: "Carrito",
  description: "Revisa los discos de tu carrito en Groove33.",
};

export default function CartPage() {
  return (
    <Container>
      <header className="border-b border-border px-6 pb-6 pt-12 md:px-8">
        <p className="mono-label text-muted-foreground">Bodega personal</p>
        <h1 className="display-title mt-3">Tu carrito</h1>
      </header>
      <CartView />
    </Container>
  );
}
