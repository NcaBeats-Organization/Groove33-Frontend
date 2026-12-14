import type { AdminOrder, VendorOrder } from "@/lib/api/types";

export type DashboardPage =
  | "overview"
  | "orders"
  | "products"
  | "users"
  | "blogs";

export type DashboardOrder = AdminOrder | VendorOrder;

export function isVendorOrder(order: DashboardOrder): order is VendorOrder {
  return "vendorSubtotal" in order;
}
