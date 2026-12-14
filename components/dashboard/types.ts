import type { Order, VendorOrder } from "@/lib/api/types";

export type DashboardPage =
  | "overview"
  | "orders"
  | "products"
  | "users"
  | "blogs";

export type DashboardOrder = Order | VendorOrder;

export function isVendorOrder(order: DashboardOrder): order is VendorOrder {
  return "vendorSubtotal" in order;
}
