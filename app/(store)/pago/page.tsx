import { CheckoutForm } from "@/components/forms/checkout-form";
import { Container } from "@/components/layout/container";

export const metadata = {
  title: "Pago",
  description: "Completa tu pedido de vinilos en Groove33.",
};

export default function CheckoutPage() {
  return (
    <Container>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8">
        <div>
          <p className="mono-label text-muted-foreground">Finalizar compra</p>
          <h1 className="display-title mt-3">Pago</h1>
        </div>
        <p className="mono-label pb-2 text-muted-foreground">Paso 2 de 2</p>
      </header>
      <CheckoutForm />
    </Container>
  );
}
