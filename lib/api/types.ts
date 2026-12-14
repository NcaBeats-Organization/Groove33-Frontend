import type { components } from "@/lib/api/schema";

type Schemas = components["schemas"];

export type Role = Schemas["UserResponse"]["role"];
export type OrderStatus = Schemas["OrderResponse"]["status"];
export type PaymentStatus = Schemas["OrderResponse"]["paymentStatus"];

export type ApiUser = Omit<Schemas["UserResponse"], "authProvider"> & {
  authProvider: "LOCAL" | "GOOGLE";
};

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export type Category = Schemas["CategoryResponse"];
export type Track = Schemas["TrackResponse"];
export type ProductSummary = Schemas["ProductSummaryResponse"];
export type ProductDetail = Schemas["ProductResponse"];
export type CartItem = Schemas["CartItemResponse"];
export type Cart = Schemas["CartResponse"];
export type OrderItem = Schemas["OrderItemResponse"];
export type Order = Schemas["OrderResponse"];
export type AdminOrder = Schemas["AdminOrderResponse"];
export type VendorOrderItem = Schemas["VendorOrderItemResponse"];
export type VendorOrder = Schemas["VendorOrderResponse"];
export type OrderStatusEvent = Schemas["OrderStatusEventResponse"];
export type ShippingQuote = Schemas["ShippingQuoteResponse"];
export type PaymentStart = Schemas["PaymentStartResponse"];
export type Region = Schemas["RegionResponse"];
export type Comuna = Schemas["ComunaResponse"];
export type Address = Schemas["AddressResponse"];
export type BlogSummary = Schemas["BlogSummaryResponse"];
export type Blog = Schemas["BlogResponse"];
export type DashboardRevenuePoint = Schemas["RevenuePoint"];
export type DashboardTopProduct = Schemas["TopProduct"];
export type Dashboard = Schemas["DashboardResponseAdminOrderResponse"];
export type VendorDashboard = Schemas["DashboardResponseVendorOrderResponse"];
export type AdminUser = Schemas["AdminUserResponse"];
