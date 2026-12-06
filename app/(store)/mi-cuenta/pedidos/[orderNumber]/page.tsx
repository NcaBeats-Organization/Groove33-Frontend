import { OrderTrackingScreen } from "@/components/orders/order-tracking-screen";

export const instant = false;

export const metadata = {
  title: "Seguimiento del pedido",
  description: "Revisa el estado y el historial de tu pedido en Groove33.",
};

export default async function OrderTrackingPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  return <OrderTrackingScreen orderNumber={orderNumber} />;
}
