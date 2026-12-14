import type { OrderStatus, PaymentStatus } from "@/lib/api/types";

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Pendiente",
  SUCCEEDED: "Pagado",
  FAILED: "Fallido",
  CANCELLED: "Cancelado",
  REFUNDED: "Reembolsado",
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Pendiente de pago",
  PAID: "Pagado",
  PREPARING: "Preparando",
  SHIPPED: "Enviado",
  IN_TRANSIT: "En camino",
  DELIVERED: "Entregado",
  PAYMENT_FAILED: "Pago fallido",
  CANCELLED: "Cancelado",
  REFUNDED: "Reembolsado",
};

export const TRACKING_STEPS: { status: OrderStatus; label: string; description: string }[] = [
  { status: "PAID", label: "Confirmado", description: "Recibimos tu pago" },
  { status: "PREPARING", label: "Preparando", description: "Revisando y embalando tus discos" },
  { status: "SHIPPED", label: "Enviado", description: "Salió de nuestra bodega" },
  { status: "IN_TRANSIT", label: "En camino", description: "En ruta de reparto" },
  { status: "DELIVERED", label: "Entregado", description: "Llegó a tu dirección" },
];

export const PAID_ORDER_STATUSES: OrderStatus[] = [
  "PAID",
  "PREPARING",
  "SHIPPED",
  "IN_TRANSIT",
  "DELIVERED",
];

export function trackingStepIndex(status: OrderStatus) {
  return TRACKING_STEPS.findIndex((step) => step.status === status);
}

export function isPaidOrderStatus(status: OrderStatus) {
  return PAID_ORDER_STATUSES.includes(status);
}

export const TERMINAL_ORDER_STATUSES: OrderStatus[] = [
  "DELIVERED",
  "PAYMENT_FAILED",
  "CANCELLED",
  "REFUNDED",
];

export function isTerminalOrderStatus(status: OrderStatus) {
  return TERMINAL_ORDER_STATUSES.includes(status);
}

export function orderStatusBadgeClass(status: OrderStatus) {
  if (status === "DELIVERED") return "bg-foreground text-background";
  if (
    status === "PAYMENT_FAILED" ||
    status === "CANCELLED" ||
    status === "REFUNDED"
  ) {
    return "bg-background text-foreground";
  }
  return "bg-main text-main-foreground";
}
